#!/usr/bin/env python3
"""Build mathbook-tablet.html: the whole book in one self-contained file.

Chrome on Android opens a local file as content://..., where links to
neighbouring files do not load. This file embeds every page, stylesheet,
script and font, and shows one page at a time inside a frame.

Run from anywhere:  python3 tools/build-tablet.py
"""
import base64
import json
import posixpath
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "mathbook-tablet.html"
MATHJAX = "assets/mathjax/tex-mml-chtml.js"
MATHJAX_FONTS = "assets/mathjax/output/chtml/fonts/woff-v2"


def data_uri(path, mime):
    return f"data:{mime};base64," + base64.b64encode((ROOT / path).read_bytes()).decode()


def embed_fonts(css, folder):
    def inline(match):
        path = posixpath.normpath(posixpath.join(folder, match[1]))
        return f"url('{data_uri(path, 'font/woff2')}')"
    return re.sub(r"url\('([^'#:]+\.woff2)'\)", inline, css)


def load_asset(path):
    text = (ROOT / path).read_text(encoding="utf-8")
    if path == MATHJAX:
        text = re.sub(r"%%URL%%/([\w-]+\.woff)",
                      lambda m: data_uri(f"{MATHJAX_FONTS}/{m[1]}", "font/woff"), text)
    elif path.endswith(".css"):
        text = embed_fonts(text, posixpath.dirname(path))
    # "<!--" alone is harmless in a script; only "<!--" followed by "<script" hides the end tag.
    low = text.lower()
    if "</style" in low or "</script" in low or ("<!--" in low and "<script" in low):
        raise SystemExit(f"{path}: contains text that would end an inline element")
    return text


def book_pages():
    files = [ROOT / "index.html", ROOT / "home.html", *sorted(ROOT.glob("chapter-*/**/*.html"))]
    return {f.relative_to(ROOT).as_posix(): f.read_text(encoding="utf-8") for f in files}


def build(sources, out):
    keys = list(sources)
    assets, pages = {}, {}

    for key, html in sources.items():
        folder = posixpath.dirname(key)

        def embed(match):
            path = posixpath.normpath(posixpath.join(folder, match[1]))
            if path not in assets:
                assets[path] = load_asset(path)
            return f"\x01{path}\x01"

        html = embed_fonts(html, folder)
        html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', embed, html)
        html = re.sub(r'<script src="([^"]+)"[^>]*></script>', embed, html)
        # MathJax goes last, so that the text of the page is parsed before it.
        mark = f"\x01{MATHJAX}\x01"
        if mark in html:
            html = html.replace(mark, "").replace("</body>", mark + "</body>")
        if re.search(r'<(?:script|img|link|source|iframe)\b[^>]*\b(?:src|href)="', html) \
                or re.search(r"url\((?!['\"]?(?:#|data:))", html):
            raise SystemExit(f"{key}: still loads a separate file")
        for href in re.findall(r'<a\b[^>]*\bhref="([^"#]+)', html):
            if posixpath.normpath(posixpath.join(folder, href)) not in keys:
                raise SystemExit(f"{key}: link to a missing page: {href}")
        pages[key] = html

    data = json.dumps({"pages": pages, "assets": assets}, ensure_ascii=False).replace("<", "\\u003c")
    template = (ROOT / "tools/tablet-shell.html").read_text(encoding="utf-8")
    assert template.count("@@DATA@@") == 1
    out.write_text(template.replace("@@DATA@@", data), encoding="utf-8", newline="\n")
    print(f"{out.name}: {len(pages)} pages, {len(assets)} assets, {out.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    build(book_pages(), OUT)
