#!/usr/bin/env python3
"""MADINDZ sync audit: local snapshot vs live site vs GitHub vs KV skills.

Read-only. Prints MATCH/DIFF per file and skills counts.
Usage: python3 scripts/audit-sync.py [--repo DIR]
"""
import argparse, hashlib, json, pathlib, sys, urllib.request

LIVE = {
    "index.html": "https://madindz.eu.org/?audit=1",
    "app.js": "https://madindz.eu.org/app.js?audit=1",
    "app.css": "https://madindz.eu.org/app.css?audit=1",
    "skills.json": "https://madindz.eu.org/skills.json?audit=1",
    "madindz-bridge.zip": "https://madindz.eu.org/madindz-bridge.zip?audit=1",
    "robots.txt": "https://madindz.eu.org/robots.txt?audit=1",
    "sitemap.xml": "https://madindz.eu.org/sitemap.xml?audit=1",
    "og.png": "https://madindz.eu.org/og.png?audit=1",
    "studio/index.html": "https://studio.madindz.eu.org/?audit=1",
    "studio/studio.js": "https://studio.madindz.eu.org/studio.js?audit=1",
    "studio/studio.css": "https://studio.madindz.eu.org/studio.css?audit=1",
}
GH_RAW = "https://raw.githubusercontent.com/madindzai/madindz/main/"

def fetch(url):
    # curl first: some proxies truncate urllib reads of large assets.
    import shutil, subprocess
    if shutil.which("curl"):
        out = subprocess.run(["curl", "-fsSL", "--retry", "3",
                              "-H", "Cache-Control: no-cache", url],
                             capture_output=True, timeout=60)
        if out.returncode == 0:
            return out.stdout
        raise RuntimeError(f"curl {out.returncode}")
    req = urllib.request.Request(url, headers={"Cache-Control": "no-cache",
                                                "User-Agent": "MADINDZ-audit-sync"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def md5(b): return hashlib.md5(b).hexdigest()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=str(pathlib.Path(__file__).resolve().parent.parent))
    args = ap.parse_args()
    repo = pathlib.Path(args.repo)
    bad = 0
    for rel, url in LIVE.items():
        local = (repo / rel).read_bytes()
        try:
            live = fetch(url)
            state = "MATCH" if live == local else "DIFF"
        except Exception as e:
            state, live = f"ERR {e}", b""
        if state != "MATCH": bad += 1
        print(f"live   {rel:24s} local={len(local)} {md5(local)[:12]} live={len(live)} {md5(live)[:12] if live else '-'} {state}")
    for rel in ["index.html", "app.js", "app.css", "skills.json", "_worker.js"]:
        local = (repo / rel).read_bytes()
        try:
            gh = fetch(GH_RAW + rel)
            state = "MATCH" if gh == local else "DIFF"
        except Exception as e:
            state, gh = f"ERR {e}", b""
        print(f"github {rel:24s} local={len(local)} {md5(local)[:12]} gh={len(gh)} {md5(gh)[:12] if gh else '-'} {state}")
    local_skills = json.loads((repo / "skills.json").read_text(encoding="utf-8")).get("skills", [])
    try:
        api = json.loads(fetch("https://madindz.eu.org/api/skills"))
        kv = api.get("skills", [])
        print(f"skills local={len(local_skills)} api_source={api.get('source')} kv={len(kv)} "
              f"{'MATCH' if len(kv) == len(local_skills) else 'DIFF (push main to refresh KV via webhook)'}")
    except Exception as e:
        print("skills ERR", e); bad += 1
    print("RESULT", "OK" if bad == 0 else f"{bad} live diffs")
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main())
