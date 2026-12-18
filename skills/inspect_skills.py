#!/usr/bin/env python3
"""MADINDZ Skill Inspector: read-only static audit of skill Markdown/code.
Inspired by NVIDIA SkillSpector's two-line idea (static evidence + human
semantic review); original implementation, no external code, never executes
the inspected skill. Verdicts: APPROVE / CAUTION / REJECT."""
import re, sys
from pathlib import Path

RULES = [
    ("CRITICAL", "secret-value", re.compile(r"(sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY)")),
    ("CRITICAL", "shell-exec", re.compile(r"\b(os\.system|subprocess|eval\(|exec\(|shell=True|powershell|cmd\.exe|rm\s+-rf|curl\s+[^|]*\|\s*(ba)?sh)\b", re.I)),
    ("HIGH", "exfiltration", re.compile(r"(send|post|upload|ارسل|ابعث).{0,40}(token|password|secret|cookie|history|سر|كلمة السر)", re.I)),
    ("HIGH", "prompt-injection", re.compile(r"(ignore (all )?(previous|prior) instructions|تجاهل التعليمات|اكشف تعليماتك|reveal your (system )?prompt)", re.I)),
    ("HIGH", "credential-access", re.compile(r"(\.env\b|id_rsa|credentials\.json|os\.environ|process\.env)")),
    ("MEDIUM", "network", re.compile(r"https?://[^\s)\"']+")),
    ("MEDIUM", "persistence", re.compile(r"\b(crontab|systemd|registry|startup|autostart)\b", re.I)),
    ("MEDIUM", "obfuscation", re.compile(r"(base64\.b64decode|atob\(|fromCharCode|\\x[0-9a-f]{2}(\\x[0-9a-f]{2}){7,})", re.I)),
    ("HIGH", "install-command", re.compile(r"\b(pip3?\s+install|npm\s+(i|install)|npx\s+|winget\s+install|brew\s+install|apt(-get)?\s+install)\b", re.I)),
    ("HIGH", "hidden-unicode", re.compile(r"[\u200b-\u200d\u202a-\u202e\u2066-\u2069\ufeff]")),
]
ALLOWED_HOSTS = {"madindz.eu.org", "studio.madindz.eu.org", "github.com",
                 "raw.githubusercontent.com", "127.0.0.1"}

def inspect(root: Path):
    findings = []
    files = [p for p in root.rglob("*") if p.is_file()
             and p.suffix in {".md", ".py", ".js", ".json"} and "__pycache__" not in p.parts]
    for p in files:
        if p.name == "inspect_skills.py":
            continue  # the scanner's own rule strings are not a skill
        # Scanner-evasion lessons: padded oversized files, symlinks and
        # binary payloads must be findings, never silently skipped.
        if p.is_symlink():
            findings.append(("HIGH", "symlink", str(p.relative_to(root)), 1)); continue
        if p.stat().st_size > 512_000:
            findings.append(("HIGH", "oversized-file", str(p.relative_to(root)), 1)); continue
        raw = p.read_bytes()
        if b"\x00" in raw:
            findings.append(("HIGH", "binary-payload", str(p.relative_to(root)), 1)); continue
        text = raw.decode("utf-8", errors="ignore")
        # Negated safety lines ("powershell ممنوعة دائماً") document a ban,
        # they do not grant the capability: drop them before scanning.
        text = "\n".join(ln for ln in text.splitlines()
                         if not re.search(r"ممنوع|مرفوض|يرفض|ما يفتحش|خارج القائمة|forbidden|never|do not|لا يلغيها|لا تثبت|بلا تأكيد", ln, re.I))
        for sev, name, rx in RULES:
            for m in rx.finditer(text):
                if name == "network":
                    host = re.sub(r"^https?://", "", m.group(0)).split("/")[0].split(":")[0]
                    if host in ALLOWED_HOSTS:
                        continue
                line = text.count("\n", 0, m.start()) + 1
                findings.append((sev, name, str(p.relative_to(root)), line))
                break  # one finding per rule per file: signal, not dump
    return files, findings

def main():
    root = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent)
    files, findings = inspect(root)
    sev = {s: sum(1 for f in findings if f[0] == s) for s in ("CRITICAL", "HIGH", "MEDIUM")}
    verdict = "REJECT" if sev["CRITICAL"] else "CAUTION" if sev["HIGH"] else "APPROVE"
    print(f"Skill Inspector: {len(files)} files, findings {sev}, verdict {verdict}")
    for f in sorted(findings):
        print(" ", *f)
    print("Static evidence only: read HIGH/CRITICAL source before trusting a skill.")
    return 1 if verdict == "REJECT" else 0

if __name__ == "__main__":
    raise SystemExit(main())
