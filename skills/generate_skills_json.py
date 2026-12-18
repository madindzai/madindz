#!/usr/bin/env python3
"""Regenerate skills.json (webhook payload) from skills/site/*.md.
Usage: python3 skills/generate_skills_json.py [output_path]
Default output: ./skills.json next to this script's parent (repo root).
Each site skill MD is the human source; skills.json stays byte-compatible
with POST /api/skills/sync (id/title/persona/prompt, cleanSkills limits)."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "skills.json")
skills = []
for fn in sorted(os.listdir(os.path.join(HERE, "site"))):
    if not fn.endswith(".md"): continue
    text = open(os.path.join(HERE, "site", fn), encoding="utf-8").read()
    fm = dict(re.findall(r"^(id|persona):\s*(.+)$", text, re.M))
    prompt = text.split("## Prompt (متوافق skills.json)",1)[1].strip()
    skills.append({"id": fm["id"].strip(), "title": fm["id"].strip(),
                   "persona": fm.get("persona","general").strip(), "prompt": prompt})
order = ["chat","write","explain","summarize","translate","code","image",
         "bac","jobs","admin","teacher","medical","training"]
skills.sort(key=lambda s: order.index(s["id"]) if s["id"] in order else 99)
json.dump({"skills": skills}, open(out,"w",encoding="utf-8"),
          ensure_ascii=False, indent=2)
print("wrote", out, len(skills), "skills")
