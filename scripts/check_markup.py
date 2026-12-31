#!/usr/bin/env python3
"""MADINDZ modern markup guard — zero dependencies, stdlib only.

Owner 31 Dec 2026: catch HTML/CSS/accessibility/SEO errors the moment
they are written, with today's methods and no complexity. Heavy stacks
(HTMLHint + Stylelint + Prettier + Husky + Lighthouse + axe) would
thicken a zero-dollar light site; this one file takes their essential
checks and runs locally before push and in CI:

  HTML  tag balance / crossed / stray tags, duplicate ids, lang+dir,
        title, meta description, viewport, theme-color, canonical
        (unless noindex), exactly one h1, heading order without skips,
        img alt, button/link accessible names, labelled fields,
        parser-blocking scripts, dead internal links.
  CSS   balanced braces/parens, unknown property names (typos),
        exact duplicate rules in one file, duplicate declarations,
        !important ratchet (count may only go down).
  SEO   robots.txt declares the sitemap; every sitemap URL maps to a
        real page; canonicals stay on the official hosts.

Official Lighthouse/PageSpeed scores still come from Google itself;
this guard never invents a number.
"""
import pathlib
import re
import sys
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML_FILES = ["index.html", "today.html", "404.html", "privacy.html",
              "terms.html", "data-deletion.html", "studio/index.html",
              "studio/404.html", "poster/index.html"]
CSS_FILES = ["madindz.css", "resilience.css", "pages.css", "404.css",
             "today.css", "studio/studio.css", "studio/404.css"]
# !important ratchet: today's counts; growth fails, shrinking is free.
IMPORTANT_BUDGET = {"madindz.css": 75, "resilience.css": 1, "pages.css": 5,
                    "404.css": 1, "today.css": 5, "studio/studio.css": 11,
                    "studio/404.css": 1}
VOID = set("area base br col embed hr img input link meta param source "
           "track wbr".split())
# Elements HTML allows to close implicitly.
OPTIONAL_CLOSE = set("p li dt dd tr td th thead tbody option".split())
KNOWN_PROPS = set("""
accent-color align-content align-items align-self all animation
animation-delay animation-direction animation-duration
animation-fill-mode animation-iteration-count animation-name
animation-timing-function appearance aspect-ratio backdrop-filter
background background-attachment background-blend-mode background-clip
background-color background-image background-origin background-position
background-repeat background-size block-size border border-block
border-block-color border-block-end border-block-start border-bottom
border-bottom-color border-bottom-left-radius border-bottom-right-radius
border-bottom-style border-bottom-width border-collapse border-color
border-end-end-radius border-end-start-radius border-image
border-inline border-inline-color border-inline-end border-inline-start
border-left border-left-color border-left-style border-left-width
border-radius border-right border-right-color border-right-style
border-right-width border-spacing border-start-end-radius
border-start-start-radius border-style border-top border-top-color
border-top-left-radius border-top-right-radius border-top-style
border-top-width border-width bottom box-shadow box-sizing
caption-side caret-color clear clip clip-path color color-scheme
column-count column-gap column-rule columns contain
contain-intrinsic-size container container-name container-type content
content-visibility counter-increment counter-reset cursor direction
display empty-cells fill fill-opacity filter flex flex-basis
flex-direction flex-flow flex-grow flex-shrink flex-wrap float font
font-family font-feature-settings font-kerning font-optical-sizing
font-size font-size-adjust font-stretch font-style font-variant
font-variant-numeric font-weight forced-color-adjust gap grid
grid-area grid-auto-columns grid-auto-flow grid-auto-rows grid-column
grid-column-end grid-column-start grid-row grid-row-end grid-row-start
grid-template grid-template-areas grid-template-columns grid-template-rows
height hyphens inline-size inset inset-block inset-block-end
inset-block-start inset-inline inset-inline-end inset-inline-start
isolation justify-content justify-items justify-self left
letter-spacing line-break line-height list-style list-style-image
list-style-position list-style-type margin margin-block margin-block-end
margin-block-start margin-bottom margin-inline margin-inline-end
margin-inline-start margin-left margin-right margin-top mask mask-image
mask-position mask-repeat mask-size max-block-size max-height
max-inline-size max-width min-block-size min-height min-inline-size
min-width mix-blend-mode object-fit object-position opacity order
outline outline-color outline-offset outline-style outline-width
overflow overflow-anchor overflow-wrap overflow-x overflow-y
overscroll-behavior padding padding-block padding-block-end
padding-block-start padding-bottom padding-inline padding-inline-end
padding-inline-start padding-left padding-right padding-top
page-break-after page-break-before page-break-inside perspective
place-content place-items place-self pointer-events position quotes
resize right rotate row-gap scale scroll-behavior scroll-margin
scroll-margin-bottom scroll-margin-top scroll-padding
scroll-padding-bottom scroll-padding-inline scroll-padding-top
scroll-snap-align scroll-snap-type scrollbar-color scrollbar-gutter
scrollbar-width shape-outside speak src stroke stroke-dasharray
stroke-linecap stroke-linejoin stroke-opacity stroke-width tab-size
table-layout text-align text-decoration text-decoration-color
text-decoration-line text-decoration-style text-indent text-justify
text-orientation text-overflow text-rendering text-shadow
text-transform text-underline-offset text-wrap top touch-action
transform transform-origin transform-style transition transition-delay
transition-duration transition-property transition-timing-function
translate unicode-bidi user-select vertical-align visibility
white-space width will-change word-break word-spacing word-wrap
writing-mode z-index zoom
""".split())

errors = []


def err(where, msg):
    errors.append(f"{where}: {msg}")


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__(convert_charrefs=True)
        self.name = name
        self.stack = []          # (tag, attrs dict)
        self.ids = {}
        self.headings = []
        self.title = ""
        self._in_title = False
        self.meta = {}
        self.canonical = None
        self.html_attrs = {}
        self.doctype = False
        self.labels_for = set()
        self.fields = []         # (tag, attrs, wrapped_in_label)
        self.controls = []       # button/a: [tag, attrs, text parts]
        self.links = []          # href/src values
        self.imgs_no_alt = 0

    def handle_decl(self, decl):
        if decl.strip().lower() == "doctype html":
            self.doctype = True

    def _open(self, tag, attrs, self_closing):
        a = dict(attrs)
        if tag == "html":
            self.html_attrs = a
        if "id" in a:
            if a["id"] in self.ids:
                err(self.name, f"duplicate id {a['id']!r}")
            self.ids[a["id"]] = True
        if re.fullmatch(r"h[1-6]", tag):
            self.headings.append(int(tag[1]))
        if tag == "title":
            self._in_title = True
        if tag == "meta":
            key = a.get("name") or a.get("property") or ""
            if key:
                self.meta.setdefault(key, a.get("content", ""))
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href", "")
        if tag == "label" and a.get("for"):
            self.labels_for.add(a["for"])
        if tag == "img" and "alt" not in a:
            self.imgs_no_alt += 1
        if tag in ("input", "select", "textarea"):
            wrapped = any(t == "label" for t, _ in self.stack)
            self.fields.append((tag, a, wrapped))
        if tag in ("button", "a"):
            self.controls.append([tag, a, []])
        for attr in ("href", "src"):
            if a.get(attr):
                self.links.append(a[attr])
        if tag == "script" and a.get("src") and not (
                "defer" in a or "async" in a or a.get("type") == "module"):
            err(self.name, f"parser-blocking script {a['src']}")
        if not self_closing and tag not in VOID:
            self.stack.append((tag, a))

    def handle_starttag(self, tag, attrs):
        self._open(tag, attrs, False)

    def handle_startendtag(self, tag, attrs):
        self._open(tag, attrs, True)

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        if tag in VOID:
            err(self.name, f"closing void element </{tag}>")
            return
        names = [t for t, _ in self.stack]
        if tag not in names:
            err(self.name, f"stray closing </{tag}>")
            return
        while self.stack and self.stack[-1][0] != tag:
            open_tag = self.stack.pop()[0]
            if open_tag not in OPTIONAL_CLOSE:
                err(self.name, f"<{open_tag}> crossed by </{tag}>")
        if self.stack:
            self.stack.pop()

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        # Text belongs to the innermost open button/link, if any.
        for tag, _ in reversed(self.stack):
            if tag in ("button", "a"):
                for c in reversed(self.controls):
                    if c[0] == tag:
                        c[2].append(data)
                break

    def finish(self, js_filled_ids):
        for tag, _ in self.stack:
            if tag not in OPTIONAL_CLOSE and tag not in ("html", "body"):
                err(self.name, f"unclosed <{tag}>")
        if not self.doctype:
            err(self.name, "missing <!DOCTYPE html>")
        if not self.html_attrs.get("lang") or not self.html_attrs.get("dir"):
            err(self.name, "html needs lang and dir")
        if not self.title.strip():
            err(self.name, "missing title")
        desc = self.meta.get("description", "")
        if not 30 <= len(desc) <= 340:
            err(self.name, f"meta description length {len(desc)}")
        if "viewport" not in self.meta:
            err(self.name, "missing viewport meta")
        if "theme-color" not in self.meta:
            err(self.name, "missing theme-color meta")
        noindex = "noindex" in self.meta.get("robots", "")
        if not noindex and not self.canonical:
            err(self.name, "indexable page without canonical")
        if self.canonical and not re.match(
                r"https://(studio\.|poster\.)?madindz\.eu\.org(/|$)",
                self.canonical):
            err(self.name, f"canonical off official host {self.canonical}")
        h1 = self.headings.count(1)
        if h1 != 1:
            err(self.name, f"h1 count {h1}, want exactly 1")
        prev = 0
        for level in self.headings:
            if prev and level > prev + 1:
                err(self.name, f"heading skip h{prev} -> h{level}")
            prev = level
        if self.imgs_no_alt:
            err(self.name, f"{self.imgs_no_alt} img without alt")
        for tag, a, parts in self.controls:
            name = (" ".join(parts).strip() or a.get("aria-label", "")
                    or a.get("title", ""))
            if name:
                continue
            # A hidden control whose label JS fills before showing it
            # (e.g. Studio fix button) is named at show time.
            if "hidden" in a and a.get("id") in js_filled_ids:
                continue
            err(self.name, f"<{tag} id={a.get('id','')!r}> "
                           "without accessible name")
        for tag, a, wrapped in self.fields:
            if a.get("type") in ("hidden", "submit", "button", "reset"):
                continue
            if "hidden" in a or a.get("aria-hidden") == "true":
                continue
            if wrapped or a.get("id") in self.labels_for:
                continue
            if any(a.get(k) for k in ("aria-label", "aria-labelledby",
                                      "placeholder", "title")):
                continue
            err(self.name, f"<{tag} id={a.get('id','')!r}> without label")
        base = pathlib.PurePosixPath(self.name).parent
        for url in self.links:
            if re.match(r"([a-z][a-z0-9+.-]*:|//|#)", url):
                continue
            path = url.split("?")[0].split("#")[0]
            if not path or path.startswith("/api/"):
                continue
            rel = path.lstrip("/") if path.startswith("/") \
                else str(base / path)
            target = ROOT / rel
            if not (target.exists() or (ROOT / (rel + ".html")).exists()
                    or (target / "index.html").exists()):
                err(self.name, f"dead internal link {url}")


def js_filled_ids():
    """Ids whose textContent JS sets (label appears before showing)."""
    ids = set()
    for js in ROOT.rglob("*.js"):
        if ".git" in js.parts or "tests" in js.parts:
            continue
        src = js.read_text(encoding="utf-8", errors="ignore")
        for var, el_id in re.findall(
                r'(\w+)\s*=\s*\$\("([\w-]+)"\)', src):
            if re.search(rf"\b{re.escape(var)}\.textContent\s*=", src):
                ids.add(el_id)
        ids.update(re.findall(
            r'getElementById\("([\w-]+)"\)\.textContent\s*=', src))
    return ids


def iter_rules(css, context=""):
    """Yield (at-rule context, selector, body); media/keyframes aware,
    so the same rule under different @media is not a duplicate."""
    i, n = 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            return
        prelude = " ".join(css[i:j].split())
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == "{":
                depth += 1
            elif css[k] == "}":
                depth -= 1
            k += 1
        body = css[j + 1:k - 1]
        if prelude.startswith("@") and "{" in body:
            yield from iter_rules(body, context + " " + prelude)
        elif prelude and not prelude.startswith("@"):
            yield context, prelude, body
        i = k


def check_css(name):
    src = (ROOT / name).read_text(encoding="utf-8")
    clean = re.sub(r"/\*.*?\*/", "", src, flags=re.S)
    clean = re.sub(r'"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'', '""', clean)
    depth = paren = 0
    for ch in clean:
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                err(name, "extra closing brace")
                depth = 0
        elif ch == "(":
            paren += 1
        elif ch == ")":
            paren -= 1
    if depth:
        err(name, f"unbalanced braces, depth {depth}")
    if paren:
        err(name, f"unbalanced parentheses, depth {paren}")
    important = clean.count("!important")
    budget = IMPORTANT_BUDGET.get(name, 0)
    if important > budget:
        err(name, f"!important {important} over ratchet budget {budget}")
    seen_rules = {}
    for context, selector, raw_body in iter_rules(clean):
        body = " ".join(raw_body.split())
        if not body:
            continue
        key = (context, selector, body)
        if key in seen_rules:
            err(name, f"exact duplicate rule {selector[:60]!r}")
        seen_rules[key] = True
        decls = {}
        for decl in raw_body.split(";"):
            if ":" not in decl:
                if decl.strip():
                    err(name, f"broken declaration {decl.strip()[:60]!r}")
                continue
            prop, value = decl.split(":", 1)
            prop, value = prop.strip().lower(), " ".join(value.split())
            if not prop or prop.startswith("--"):
                continue
            base = re.sub(r"^-(webkit|moz|ms|o)-", "", prop)
            if prop in ("-webkit-tap-highlight-color",):
                pass
            elif base not in KNOWN_PROPS:
                err(name, f"unknown property {prop!r} in {selector[:40]!r}")
            if decls.get(prop) == value:
                err(name, f"duplicate declaration {prop} in "
                          f"{selector[:40]!r}")
            decls[prop] = value


def check_seo():
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if "Sitemap: https://madindz.eu.org/sitemap.xml" not in robots:
        err("robots.txt", "sitemap not declared")
    if "Disallow: /api/" not in robots:
        err("robots.txt", "/api/ must stay disallowed")
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    for loc in re.findall(r"<loc>([^<]+)</loc>", sitemap):
        m = re.match(r"https://(studio\.)?madindz\.eu\.org(/.*)?$", loc)
        if not m:
            err("sitemap.xml", f"off-host URL {loc}")
            continue
        path = (m.group(2) or "/").strip("/")
        prefix = "studio/" if m.group(1) else ""
        candidates = [ROOT / prefix / (path or "index.html"),
                      ROOT / prefix / (path + ".html"),
                      ROOT / prefix / path / "index.html"]
        if path and not any(c.exists() for c in candidates):
            err("sitemap.xml", f"URL without page {loc}")


def main():
    filled = js_filled_ids()
    for name in HTML_FILES:
        page = Page(name)
        page.feed((ROOT / name).read_text(encoding="utf-8"))
        page.close()
        page.finish(filled)
    for name in CSS_FILES:
        check_css(name)
    check_seo()
    if errors:
        print("MARKUP_FAIL")
        for e in errors:
            print(" -", e)
        return 1
    print(f"MARKUP_OK html={len(HTML_FILES)} css={len(CSS_FILES)} "
          "a11y+seo light, zero dependencies")
    return 0


if __name__ == "__main__":
    sys.exit(main())
