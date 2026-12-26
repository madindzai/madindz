#!/usr/bin/env python3
"""MADINDZ unified skills builder (spec madindz-skill/1, see SPEC.md).

- Refreshes `version: 1` + `sha256:` frontmatter in every skills/site/*.md
  and skills/bridge/*.md (checksum over the canonical form in SPEC.md).
- Writes skills/index.json: full catalog with per-skill share refs
  (GitHub ?skill= link + self-contained #skill= hash pack).
- Writes ../skills.json: site skills for the GitHub->KV webhook
  (id/title/persona/prompt + kind/version/sha256; old consumers ignore extras).
Usage: python3 skills/build_index.py [--check]   (--check: verify only)
"""
import base64, gzip, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CHECK = "--check" in sys.argv
SECTIONS = ["## الوصف", "## الأوامر المسموحة", "## المدخلات المطلوبة", "## شروط الأمان", "## الحوكمة"]
GOV = ["license","origin","dependencies","permissions","cost","status"]

def parse(text):
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.S)
    if not m: raise ValueError("frontmatter missing")
    fm = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(":")
        if v.strip(): fm[k.strip()] = v.strip()
    return fm, m.group(2)

def checksum(fm, body, code=""):
    canon = "\n".join(["madindz-skill-v1", fm["id"], fm["kind"], fm["title"],
                       fm.get("persona") or fm.get("tier", ""),
                       body.strip(), code.strip()]) + "\n"
    return hashlib.sha256(canon.encode()).hexdigest()

def hash_pack(skill):
    raw = json.dumps({"v": 1, "kind": "skill-pack", "skill": skill},
                     ensure_ascii=False, separators=(",", ":")).encode()
    return base64.urlsafe_b64encode(gzip.compress(raw, 9)).decode().rstrip("=")

skills, errors = [], []
for kind_dir in ("site", "bridge"):
    for fn in sorted(os.listdir(os.path.join(HERE, kind_dir))):
        if not fn.endswith(".md"): continue
        path = os.path.join(HERE, kind_dir, fn)
        text = open(path, encoding="utf-8").read()
        fm, body = parse(text)
        for s in SECTIONS:
            if s not in body: errors.append(f"{fn}: missing {s}")
        for g in GOV:
            if g not in fm: errors.append(f"{fn}: missing governance {g}")
        digest = checksum(fm, body)
        if fm.get("sha256") != digest or fm.get("version") != "1":
            if CHECK:
                errors.append(f"{fn}: stale version/sha256")
            else:
                head = re.sub(r"^(version|sha256):.*\n", "", text.split("---\n", 2)[1],
                              flags=re.M)
                text = "---\n" + head + f"version: 1\nsha256: {digest}\n---\n" + body
                open(path, "w", encoding="utf-8").write(text)
                fm["version"], fm["sha256"] = "1", digest
        entry = {"id": fm["id"], "title": fm["title"], "kind": fm["kind"],
                 "version": 1, "sha256": digest,
                 "path": f"skills/{kind_dir}/{fn}"}
        if fm.get("persona"): entry["persona"] = fm["persona"]
        if fm.get("tier"): entry["tier"] = fm["tier"]
        if fm.get("mode"): entry["mode"] = fm["mode"]
        entry["governance"] = {g: fm.get(g,"") for g in GOV}
        pack_skill = dict(entry, body=body.strip())
        entry["share"] = {
            "github": f"?skill=github:madindzai/madindz/skills/{kind_dir}/{fn}",
            "hash": "#skill=" + hash_pack(pack_skill)}
        if kind_dir == "site":
            entry["prompt"] = body.split("## Prompt (متوافق skills.json)", 1)[1].strip()
        skills.append(entry)

ids = [s["id"] for s in skills]
if len(ids) != len(set(ids)): errors.append("duplicate ids")
# bridge tiers must match bridge code allowlists
bridge_src = open(os.path.join(HERE, "..", "bridge", "madindz_bridge.py"),
                  encoding="utf-8").read()
def code_set(name):
    m = re.search(name + r"\s*=\s*\{([^}]*)\}", bridge_src)
    return set(re.findall(r'"([a-z_]+)"', m.group(1))) if m else set()
safe, critical = code_set("SAFE_ACTIONS"), code_set("CRITICAL_ACTIONS")
for s in skills:
    if s["kind"] != "bridge" or "prompt" in s: continue
    want = "critical" if s["id"] in critical else "safe" if s["id"] in safe else "medium"
    if s["id"] in ("organize_downloads", "cleanup_temp_preview"): continue  # dynamic
    if s.get("tier") != want: errors.append(f"{s['id']}: tier {s.get('tier')} != code {want}")

if errors:
    print("FAIL"); [print(" -", e) for e in errors]; sys.exit(1)
if CHECK:
    print(f"OK check: {len(skills)} skills, checksums+sections+tiers valid"); sys.exit(0)

order = ["chat","write","explain","summarize","translate","code","image",
         "bac","jobs","admin","teacher","medical","training","maps","cinematic",
         "design","findskills","mesh","projectideas","proprompt","toolconnect",
         "darija","voice","memory","studio","poster","bridge","orchestrate"]
site = sorted((s for s in skills if "prompt" in s),
              key=lambda s: order.index(s["id"]) if s["id"] in order else 99)
json.dump({"skills": [{k: s[k] for k in
            ("id","title","kind","mode","version","persona","sha256","prompt","governance")}
            for s in site]},
          open(os.path.join(HERE, "..", "skills.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=2)
json.dump({"spec": "madindz-skill/1", "count": len(skills),
           "skills": [{k: v for k, v in s.items() if k != "prompt"}
                      for s in skills]},
          open(os.path.join(HERE, "index.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
print(f"OK built: {len(skills)} skills ({len(site)} site), index.json + skills.json")
