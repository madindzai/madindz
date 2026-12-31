#!/usr/bin/env python3
"""MADINDZ asset sync — one generator for fingerprints, SRI, manifest.

Manual fingerprint updates caused stale ?v= tokens, a manifest missing
files, and no SRI on the main page. Run after any asset change:

    python3 scripts/sync_assets.py

It rewrites, in dependency order:
  1. ?v=<md5[:12]> refs inside dynamic loaders (hybrid/integrated),
  2. ASSET_FINGERPRINTS in _worker.js (cache-immutable map),
  3. ?v= refs + integrity="sha384-..." in every HTML page
     (local script/stylesheet only; Turnstile stays the exception),
  4. SYNC-MANIFEST.json from the whole tree (itself excluded: a file
     cannot contain its own MD5).
check_release.py verifies all four without writing.
"""
import base64
from datetime import datetime, timezone
import hashlib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML_FILES = ["index.html", "today.html", "404.html",
              "privacy.html", "terms.html", "data-deletion.html",
              "studio/index.html", "studio/404.html", "poster/index.html"]
LOADER_FILES = ["hybrid.js", "integrated.js", "studio/studio.js", "i18n.js", "boot.js", "madindz.js"]
ASSET_SUFFIXES = {".js", ".css", ".png", ".svg", ".ico", ".mp3"}


def md5_12(path):
    return hashlib.md5(path.read_bytes()).hexdigest()[:12]


def sha384(path):
    digest = hashlib.sha384(path.read_bytes()).digest()
    return "sha384-" + base64.b64encode(digest).decode()


def asset_paths():
    """Fingerprint map keys: root assets + studio assets + known extras."""
    paths = []
    for p in sorted(ROOT.iterdir()):
        # _worker.js holds the map itself: it can never fingerprint
        # its own content, and it is never served as a static asset.
        if p.is_file() and p.suffix in ASSET_SUFFIXES and p.name != "_worker.js":
            paths.append("/" + p.name)
    studio = ROOT / "studio"
    if studio.is_dir():
        for p in sorted(studio.iterdir()):
            if p.is_file() and p.suffix in ASSET_SUFFIXES:
                paths.append("/studio/" + p.name)
    for extra in ["/capsule/capsule.js", "/eval/run_eval.js"]:
        if (ROOT / extra[1:]).is_file():
            paths.append(extra)
    return sorted(set(paths))


def resolve_ref(ref, html_rel):
    """Map an href/src to a repo-relative path, or None if external."""
    ref = ref.split("?")[0].split("#")[0]
    if not ref or ref.startswith(("http://", "https://", "//", "data:")):
        # Same-site absolute wing URLs still resolve to local files.
        for host, prefix in [("https://studio.madindz.eu.org/", "studio/"),
                             ("https://madindz.eu.org/", "")]:
            if ref.startswith(host):
                return prefix + ref[len(host):]
        return None
    if ref.startswith("/"):
        return ref[1:]
    base = pathlib.PurePosixPath(html_rel).parent
    return str(base / ref) if str(base) != "." else ref


def sync_loaders():
    for rel in LOADER_FILES:
        p = ROOT / rel
        if not p.is_file():
            continue
        text = p.read_text(encoding="utf-8")

        def sub(m):
            name, _ = m.group(1), m.group(2)
            f = ROOT / name.lstrip('/')
            if not f.is_file():
                f = p.parent / name.lstrip('/')
            return f"{name}?v={md5_12(f)}" if f.is_file() else m.group(0)

        text = re.sub(r"([A-Za-z0-9_./-]+\.(?:js|css))\?v=([0-9a-f]+)", sub, text)
        # Dynamic-loader SRI: s.src='x.js?v=..';s.integrity='sha384-..'
        def sub_sri(m):
            f = ROOT / m.group(1).lstrip('/')
            if not f.is_file():
                f = p.parent / m.group(1).lstrip('/')
            if not f.is_file():
                return m.group(0)
            return m.group(0).split("s.integrity=")[0] + \
                "s.integrity='" + sha384(f) + "'"
        text = re.sub(
            r"s\.src='([A-Za-z0-9_./-]+\.js)\?v=[0-9a-f]+';s\.integrity='[^']*'",
            sub_sri, text)
        # hybrid.js SRI map for extras/dynamic/proactive
        if rel == "hybrid.js":
            sri = {}
            for key, name in [("extras", "extras.js"),
                              ("dynamic", "dynamic-voice.js"),
                              ("proactive", "proactive.js")]:
                if (ROOT / name).is_file():
                    sri[key] = sha384(ROOT / name)
            text = re.sub(r"const SRI=\{[^}]*\};",
                          "const SRI=" + json.dumps(sri) + ";", text, count=1)
        p.write_text(text, encoding="utf-8")


def sync_worker_map(paths):
    p = ROOT / "_worker.js"
    text = p.read_text(encoding="utf-8")
    mapping = {path: md5_12(ROOT / path[1:]) for path in paths}
    rendered = "ASSET_FINGERPRINTS = " + json.dumps(mapping, sort_keys=True) + ";"
    text, n = re.subn(r"ASSET_FINGERPRINTS = \{.*?\};", rendered, text,
                      count=1, flags=re.S)
    if n != 1:
        raise SystemExit("ASSET_FINGERPRINTS not found in _worker.js")
    p.write_text(text, encoding="utf-8")
    return mapping


def sync_html(mapping):
    for rel in HTML_FILES:
        p = ROOT / rel
        if not p.is_file():
            continue
        text = p.read_text(encoding="utf-8")

        def sub_ref(m):
            ref = m.group(1)
            local = resolve_ref(ref, rel)
            if not local or not (ROOT / local).is_file():
                return m.group(0)
            token = mapping.get("/" + local) or md5_12(ROOT / local)
            return ref.split("?")[0] + "?v=" + token

        text = re.sub(r"([A-Za-z0-9_./:-]+\.(?:js|css|png|svg|ico))\?v=[0-9a-f]+",
                      lambda m: sub_ref(m), text)

        def sub_tag(m):
            tag = m.group(0)
            ref_m = re.search(r'(?:src|href)="([^"]+)"', tag)
            if not ref_m:
                return tag
            local = resolve_ref(ref_m.group(1), rel)
            if not local or not (ROOT / local).is_file():
                return tag
            if not local.endswith((".js", ".css")):
                return tag
            integrity = sha384(ROOT / local)
            tag = re.sub(r'\s+integrity="[^"]*"', "", tag)
            tag = re.sub(r'\s+crossorigin(?:="[^"]*")?', "", tag)
            return tag[:-1] + f' integrity="{integrity}" crossorigin="anonymous">'

        text = re.sub(r'<script\b[^>]*\bsrc="[^"]+"[^>]*>', sub_tag, text)
        text = re.sub(r'<link\b[^>]*rel="stylesheet"[^>]*>', sub_tag, text)
        text = re.sub(r'<link\b[^>]*rel="preload"[^>]*as="script"[^>]*>', sub_tag, text)
        p.write_text(text, encoding="utf-8")


def sync_headers(mapping):
    """Early Hints preloads in _headers must carry current fingerprints,
    or browsers preload a stale asset and download the real one again."""
    hp = ROOT / "_headers"
    if not hp.is_file():
        return
    text = hp.read_text(encoding="utf-8")
    def sub(m):
        path = m.group(1)
        token = mapping.get(path)
        return f"<{path}?v={token}>" if token else m.group(0)
    text = re.sub(r"<(/[A-Za-z0-9_./-]+\.(?:js|css))\?v=[0-9a-f]+>", sub, text)
    hp.write_text(text, encoding="utf-8")


def sync_studio_sw():
    sw = ROOT / "studio" / "sw.js"
    studio_js = ROOT / "studio" / "studio.js"
    if not sw.is_file() or not studio_js.is_file():
        return
    text = sw.read_text(encoding="utf-8")
    text = re.sub(r"madindz-studio-[0-9a-f]{12}",
                  "madindz-studio-" + md5_12(studio_js), text)
    sw.write_text(text, encoding="utf-8")


def sync_studio_worker_map(mapping):
    w = ROOT / "studio" / "_worker.js"
    if not w.is_file():
        return
    sub = {k[len("/studio"):]: v for k, v in mapping.items()
           if k.startswith("/studio/") and k != "/studio/_worker.js"}
    text = w.read_text(encoding="utf-8")
    text = re.sub(r"const FINGERPRINTS = \{[^}]*\};",
                  "const FINGERPRINTS = " + json.dumps(sub, sort_keys=True) + ";",
                  text, count=1)
    w.write_text(text, encoding="utf-8")

def sync_manifest():
    files = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT).as_posix()
        if rel == "SYNC-MANIFEST.json" or rel.startswith(".git/"):
            continue
        if rel.endswith(".log") or "__pycache__" in rel:
            continue
        data = p.read_bytes()
        files.append({"path": rel, "bytes": len(data),
                      "md5": hashlib.md5(data).hexdigest()})
    old = {}
    manifest_path = ROOT / "SYNC-MANIFEST.json"
    if manifest_path.is_file():
        try:
            old = json.loads(manifest_path.read_text(encoding="utf-8"))
        except Exception:
            old = {}
    manifest = {
        "generated": old.get("generated", "scripts/sync_assets.py"),
        "source": old.get("source", ""),
        "file_count": len(files),
        "total_bytes": sum(f["bytes"] for f in files),
        "files": files,
    }
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=1) + "\n",
        encoding="utf-8")
    return len(files)


def stamp_skills():
    w = ROOT / "_worker.js"
    t = w.read_text()
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    t2 = re.sub(r'const SKILLS_BUNDLED_AT = "[^"]+";',
                f'const SKILLS_BUNDLED_AT = "{now}";', t)
    if t2 != t:
        w.write_text(t2)

def main():
    stamp_skills()
    sync_loaders()
    # sw.js embeds studio.js fingerprint: settle it before the map,
    # or the map fingerprints the previous sw.js content.
    sync_studio_sw()
    paths = asset_paths()
    sync_studio_sw()
    mapping = sync_worker_map(paths)
    sync_studio_worker_map(mapping)
    mapping = sync_worker_map(asset_paths())
    sync_html(mapping)
    sync_headers(mapping)
    count = sync_manifest()
    print(f"SYNC_ASSETS_OK fingerprints={len(mapping)} manifest_files={count}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
