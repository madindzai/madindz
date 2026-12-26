#!/usr/bin/env python3
"""MADINDZ release guard — تحصين التحديثات القادمة.

يفشل (exit 1) إذا:
- SYNC-MANIFEST.json ما يطابقش الملفات (مسار/حجم/MD5) ولا العدد/المجموع غالط.
- لقينا نمط سر حقيقي في ملف نصي (مفتاح خاص، توكن GitHub/OpenAI/AWS/Slack، JWT).
- skills.json نقصاتو الحوكمة ولا mode، ولا مهارة موافقة بشرية تبدلت بصمت.
- ملفات البوابات الإجبارية غائبة (فحص الصوت، حارس الصوت، Turnstile الصامت، CODEOWNERS).
بلا شبكة، بلا كتابة. يخدم في كل PR عبر فحص Tests المطلوب في حماية الفرع.
"""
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
]
# مهارات الموافقة البشرية: ما تتبدلش لتلقائية بصمت
HUMAN_SKILLS = {"findskills", "mesh", "toolconnect", "memory", "poster", "bridge"}


def fail(msg):
    print(f"RELEASE_CHECK_FAIL {msg}")
    return 1


def main():
    errors = 0

    manifest_path = ROOT / "SYNC-MANIFEST.json"
    if not manifest_path.exists():
        return fail("manifest missing")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    files = manifest.get("files", [])
    if manifest.get("file_count") != len(files):
        errors += fail(f"manifest file_count {manifest.get('file_count')} != {len(files)}")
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
            errors += fail(f"manifest size {rel} {len(data)} != {entry['bytes']}")
        if hashlib.md5(data).hexdigest() != entry["md5"]:
            errors += fail(f"manifest md5 {rel}")
    if manifest.get("total_bytes") != total:
        errors += fail(f"manifest total_bytes {manifest.get('total_bytes')} != {total}")

    for rel in REQUIRED_GATES:
        if not (ROOT / rel).is_file():
            errors += fail(f"required gate missing {rel}")
        if rel not in seen and rel != ".github/CODEOWNERS":
            errors += fail(f"required gate not in manifest {rel}")

    skills = json.loads((ROOT / "skills.json").read_text(encoding="utf-8")).get("skills", [])
    if len(skills) != 28:
        errors += fail(f"skills count {len(skills)} != 28")
    for skill in skills:
        sid = skill.get("id", "?")
        if skill.get("mode") not in ("auto", "human"):
            errors += fail(f"skill {sid} mode invalid")
        gov = skill.get("governance")
        if not isinstance(gov, dict) or not gov:
            errors += fail(f"skill {sid} governance missing")
        if sid in HUMAN_SKILLS and skill.get("mode") != "human":
            errors += fail(f"skill {sid} must stay mode=human")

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

    if errors:
        print(f"RELEASE_CHECK_FAIL errors={errors}")
        return 1
    print(
        f"RELEASE_CHECK_OK files={len(files)} bytes={total} "
        f"skills={len(skills)} human={sum(1 for s in skills if s.get('mode') == 'human')} "
        f"gates={len(REQUIRED_GATES)} secrets=0"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
