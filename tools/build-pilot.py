#!/usr/bin/env python3
"""Build pilot/mathbook-pilot.html: the new cover, index and Chapter 1 opening,
with Chapter 1's own lessons under the pilot layer. The lessons are not edited.

Run from anywhere:  python3 tools/build-pilot.py
"""
import importlib.util
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("tablet", ROOT / "tools/build-tablet.py")
tablet = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tablet)

PALETTES = '<script src="../../assets/js/palettes.js"></script>'


def plain(html):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html)).strip()


def contents():
    """Chapter and lesson titles, read from the book's own index pages."""
    home = (ROOT / "home.html").read_text(encoding="utf-8")
    out = []
    for n in range(1, 7):
        name = plain(re.search(rf'chapter-{n}/index\.html">.*?<h3[^>]*>(.*?)</h3>', home, re.S)[1])
        page = (ROOT / f"chapter-{n}/index.html").read_text(encoding="utf-8")
        cards = re.findall(r'lesson-card[^"]*" href="(lessons/lesson-\d+\.html)"[^>]*>.*?<h3[^>]*>(.*?)</h3>', page, re.S)
        out.append({"name": name, "lessons": [plain(t) for _, t in cards]})
    return out


def main():
    toc = contents()
    assert sum(len(c["lessons"]) for c in toc) == 37, [len(c["lessons"]) for c in toc]
    front = (ROOT / "pilot/front.html").read_text(encoding="utf-8")
    front = front.replace("@@TOC@@", json.dumps(toc, ensure_ascii=False).replace("<", "\\u003c"))
    pages = {}
    for key, start in (("index.html", "cover"), ("home.html", "toc"), ("chapter-1/index.html", "chapter")):
        up = "../" if "/" in key else ""
        pages[key] = front.replace("@@START@@", start).replace("@@UP@@", up)
    for file in sorted(ROOT.glob("chapter-1/lessons/*.html")):
        html = file.read_text(encoding="utf-8")
        assert PALETTES in html and html.count("</main>") == 1, file
        html = html.replace(PALETTES, '<link rel="stylesheet" href="../../pilot/colours.css">\n<link rel="stylesheet" href="../../pilot/lesson.css">\n' + PALETTES)
        html = html.replace("</main>", '</main>\n<script src="../../pilot/topics.js"></script>\n<script src="../../pilot/lesson.js"></script>')
        pages[file.relative_to(ROOT).as_posix()] = html
    tablet.build(pages, ROOT / "pilot/mathbook-pilot.html")


if __name__ == "__main__":
    main()
