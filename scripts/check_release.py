#!/usr/bin/env python3
"""MADINDZ release guard — حراس المستقبل (المالك 30 ديسمبر).

يوقف (exit 1) الضرر الحقيقي فقط:
- نمط سر حقيقي في ملف نصي، مهارة موافقة بشرية تبدلت لتلقائية بصمت،
  حوكمة/mode ناقصة، بوابة إجبارية غائبة، ملف في manifest مفقود،
  أو SRI ناقص/غير مطابق يكسر الحي.
ينبّه فقط (RELEASE_CHECK_WARN، بلا إيقاف تطوير مأذون):
- انحراف SYNC-MANIFEST (حجم/MD5/عدد/ملف جديد غير مدرج) — يُزامَن
  بـscripts/sync_assets.py قبل النشر، ولا يوقف الاختبار أو الدفع.
- عدد مهارات غير 28 — التطور مأذون ما دامت الحوكمة والموافقة ثابتة.
بلا شبكة، بلا كتابة.
"""
import base64
import hashlib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

SECRET_PATTERNS = [
    ("private-key", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----")),
    ("github-token", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{36,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b")),
    ("openai-key", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b")),
    ("aws-key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("slack-token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b")),
    ("jwt", re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b")),
]
TEXT_SUFFIXES = {".js", ".py", ".md", ".json", ".html", ".css", ".yml", ".yaml", ".toml", ".txt", ".xml", ".webmanifest", ""}
REQUIRED_GATES = [
    "scripts/check_voice.py",
    "scripts/check_release.py",
    "tests/test_voice_guard.js",
    "tests/test_turnstile_silent.js",
    "scripts/smoke_test.mjs",
    "tests/test_smoke_guard.js",
    "tests/test_adversary_gates.js",
    ".github/CODEOWNERS",
    ".github/workflows/tests.yml",
    "voice-madindz.mp3",
    "skills/schema.json",
]
# مهارات الموافقة البشرية: ما تتبدلش لتلقائية بصمت
HUMAN_SKILLS = {"findskills", "mesh", "toolconnect", "memory", "poster", "bridge"}


def fail(msg):
    print(f"RELEASE_CHECK_FAIL {msg}")
    return 1


def warn(msg):
    print(f"RELEASE_CHECK_WARN {msg} (sync: scripts/sync_assets.py)")
    return 1


def main():
    errors = 0
    warnings = 0

    manifest_path = ROOT / "SYNC-MANIFEST.json"
    if not manifest_path.exists():
        return fail("manifest missing")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    files = manifest.get("files", [])
    if manifest.get("file_count") != len(files):
        warnings += warn(f"manifest file_count {manifest.get('file_count')} != {len(files)}")
    total = 0
    seen = set()
    for entry in files:
        rel = entry["path"]
        if rel in seen:
            errors += fail(f"manifest duplicate {rel}")
        seen.add(rel)
        path = ROOT / rel
        if not path.is_file():
            errors += fail(f"manifest missing file {rel}")
            continue
        data = path.read_bytes()
        total += len(data)
        if len(data) != entry["bytes"]:
            warnings += warn(f"manifest size {rel} {len(data)} != {entry['bytes']}")
        if hashlib.md5(data).hexdigest() != entry["md5"]:
            warnings += warn(f"manifest md5 {rel}")
    if manifest.get("total_bytes") != total:
        warnings += warn(f"manifest total_bytes {manifest.get('total_bytes')} != {total}")

    for rel in REQUIRED_GATES:
        if not (ROOT / rel).is_file():
            errors += fail(f"required gate missing {rel}")
        if rel not in seen and rel != ".github/CODEOWNERS":
            warnings += warn(f"required gate not in manifest {rel}")

    skills = json.loads((ROOT / "skills.json").read_text(encoding="utf-8")).get("skills", [])
    if len(skills) != 28:
        warnings += warn(f"skills count {len(skills)} != 28")
    for skill in skills:
        sid = skill.get("id", "?")
        if skill.get("mode") not in ("auto", "human"):
            errors += fail(f"skill {sid} mode invalid")
        gov = skill.get("governance")
        if not isinstance(gov, dict) or not gov:
            errors += fail(f"skill {sid} governance missing")
        if sid in HUMAN_SKILLS and skill.get("mode") != "human":
            errors += fail(f"skill {sid} must stay mode=human")

    schema_path = ROOT / "skills/schema.json"
    if not schema_path.is_file():
        errors += fail("skill schema missing")
    else:
        contracts = json.loads(schema_path.read_text(encoding="utf-8")).get("contracts", {})
        for skill in skills:
            sid = skill.get("id")
            contract = contracts.get(sid)
            if not isinstance(contract, dict):
                errors += fail(f"skill {sid} schema contract missing")
                continue
            for field in ("id", "version", "input", "output", "tools", "checks", "timeoutMs", "quota", "proof"):
                if field not in contract:
                    errors += fail(f"skill {sid} schema field missing {field}")
            if contract.get("quota") != "free-only":
                errors += fail(f"skill {sid} schema quota must be free-only")
            if sid == "news" and not {"title", "source", "time", "link"}.issubset(contract.get("checks", [])):
                errors += fail("skill news schema checks incomplete")
    for old in ("app.js", "app.css"):
        if (ROOT / old).exists():
            errors += fail(f"old isolated file returned {old}")

    self_rel = "scripts/check_release.py"
    for entry in files:
        rel = entry["path"]
        if rel == self_rel or pathlib.Path(rel).suffix not in TEXT_SUFFIXES:
            continue
        path = ROOT / rel
        if not path.is_file():
            continue
        try:
            text = path.read_text(encoding="utf-8", errors="strict")
        except (UnicodeDecodeError, ValueError):
            continue
        for name, pattern in SECRET_PATTERNS:
            if pattern.search(text):
                errors += fail(f"secret pattern {name} in {rel}")

    # Manifest completeness: every file on disk must be listed.
    # SYNC-MANIFEST.json itself is the one exception (it cannot contain
    # its own MD5); runtime logs and caches are not shipped.
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT).as_posix()
        if rel == "SYNC-MANIFEST.json" or rel.startswith(".git/"):
            continue
        if rel.endswith(".log") or "__pycache__" in rel:
            continue
        if rel not in seen:
            warnings += warn(f"manifest incomplete: {rel} not listed")

    # SRI: every local script/stylesheet in HTML must carry a sha384
    # integrity matching the file (Turnstile is external, exempt).
    for rel in ["index.html", "today.html", "404.html",
                "privacy.html", "terms.html", "data-deletion.html",
                "studio/index.html", "studio/404.html",
                "poster/index.html"]:
        page = ROOT / rel
        if not page.is_file():
            continue
        text = page.read_text(encoding="utf-8", errors="ignore")
        for tag in re.findall(r'<(?:script|link)\b[^>]*>', text):
            ref_m = re.search(r'(?:src|href)="([^"]+)"', tag)
            if not ref_m:
                continue
            ref = ref_m.group(1).split("?")[0]
            if ref.startswith(("http://", "https://", "//", "data:")):
                continue
            if not ref.endswith((".js", ".css")):
                continue
            local = ref[1:] if ref.startswith("/") else str(
                pathlib.PurePosixPath(rel).parent / ref)
            if local.startswith("./"):
                local = local[2:]
            target = ROOT / local
            if not target.is_file():
                errors += fail(f"sri target missing {rel} -> {ref}")
                continue
            want = "sha384-" + base64.b64encode(
                hashlib.sha384(target.read_bytes()).digest()).decode()
            got_m = re.search(r'integrity="([^"]+)"', tag)
            if not got_m:
                errors += fail(f"sri missing {rel} -> {ref}")
            elif got_m.group(1) != want:
                errors += fail(f"sri mismatch {rel} -> {ref} "
                               "(run scripts/sync_assets.py)")

    if errors:
        print(f"RELEASE_CHECK_FAIL errors={errors}")
        return 1
    print(
        f"RELEASE_CHECK_OK files={len(files)} bytes={total} "
        f"skills={len(skills)} human={sum(1 for s in skills if s.get('mode') == 'human')} "
        f"gates={len(REQUIRED_GATES)} secrets=0 warnings={warnings}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
