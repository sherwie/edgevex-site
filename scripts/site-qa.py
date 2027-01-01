#!/usr/bin/env python3
"""EdgeVex site-wide QA gate. Exits 1 on any failure.

Checks every site page for: em/en dashes, banned AI cliches, title (50 to 60)
and meta description (140 to 155) bounds on indexable pages, valid JSON-LD,
canonical URL correctness, broken internal links and assets, approved /go/
links with sponsored rel attributes, safe target=_blank links, empty list
items, images without alt text, 45 to 60 word answer-first paragraphs under
question H2s on articles, sitemap and llms.txt coverage, and layout sync.
"""
import html
import json
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOMAIN = "https://edgevex.com"
EXCLUDE_PARTS = {"reels-studio", "node_modules", ".git"}
APPROVED_GO = {"/go/make", "/go/n8n", "/go/systeme", "/go/beehiiv", "/go/elevenlabs"}
CLICHES = ["game-changer", "game changer", "revolutionize", "unlock the power of", "delve", "leverage", "synergy"]

errors = []


def fail(where, msg):
    errors.append(f"{where}: {msg}")


def site_pages():
    return sorted(
        p for p in ROOT.rglob("*.html")
        if not (set(p.relative_to(ROOT).parts) & EXCLUDE_PARTS)
    )


def url_path(page):
    rel = page.relative_to(ROOT).as_posix()
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel


def resolve(href):
    clean = href.split("#")[0].split("?")[0]
    if clean in ("", "/"):
        return ROOT / "index.html"
    if clean.endswith("/"):
        return ROOT / clean.lstrip("/") / "index.html"
    return ROOT / clean.lstrip("/")


def strip_tags(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def check_text(where, text):
    if "\u2014" in text:
        fail(where, f"{text.count(chr(0x2014))} em dash(es)")
    if "\u2013" in text:
        fail(where, f"{text.count(chr(0x2013))} en dash(es)")
    low = text.lower()
    for c in CLICHES:
        if c in low:
            fail(where, f"banned cliche '{c}'")


def main():
    pages = site_pages()
    indexable = set()

    for page in pages:
        rel = page.relative_to(ROOT).as_posix()
        text = page.read_text(encoding="utf-8")
        path = url_path(page)
        check_text(rel, text)
        noindex = bool(re.search(r'<meta name="robots" content="[^"]*noindex', text))
        if not noindex:
            indexable.add(path)

        title = re.search(r"<title>(.*?)</title>", text, re.S)
        desc = re.search(r'<meta name="description" content="(.*?)"', text)
        tlen = len(html.unescape(title.group(1))) if title else 0
        dlen = len(html.unescape(desc.group(1))) if desc else 0
        if not noindex and not (50 <= tlen <= 60):
            fail(rel, f"title length {tlen} (need 50 to 60)")
        if not (140 <= dlen <= 155):
            fail(rel, f"description length {dlen} (need 140 to 155)")
        if '<link rel="icon" type="image/svg+xml" href="/favicon.svg">' not in text:
            fail(rel, "missing /favicon.svg icon link")

        if not noindex:
            canon = re.search(r'<link rel="canonical" href="([^"]+)"', text)
            if not canon or canon.group(1) != DOMAIN + path:
                fail(rel, f"canonical should be {DOMAIN + path}")
            for tag in ("og:title", "og:description", "og:url", "og:image", "twitter:card"):
                if tag not in text:
                    fail(rel, f"missing {tag}")

        for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S):
            try:
                json.loads(block)
            except json.JSONDecodeError as e:
                fail(rel, f"invalid JSON-LD: {e}")

        for m in re.finditer(r'<a\s([^>]*)>', text):
            attrs = m.group(1)
            href_m = re.search(r'href="([^"]*)"', attrs)
            href = href_m.group(1) if href_m else ""
            if href.startswith("/go/"):
                if href.rstrip("/") not in APPROVED_GO:
                    fail(rel, f"unapproved affiliate link {href}")
                if 'rel="sponsored nofollow noopener"' not in attrs or 'target="_blank"' not in attrs:
                    fail(rel, f"{href} missing rel=\"sponsored nofollow noopener\" target=\"_blank\"")
            elif 'target="_blank"' in attrs and "noopener" not in attrs:
                fail(rel, f"target=_blank without noopener on {href}")

        for m in re.finditer(r'(?:href|src)="(/[^"]*)"', text):
            href = m.group(1)
            if href.startswith("/go/"):
                continue
            if not resolve(href).exists():
                fail(rel, f"broken internal link {href}")

        if re.search(r"<li>\s*</li>", text):
            fail(rel, "empty <li></li>")
        for img in re.findall(r"<img\b[^>]*>", text):
            if "alt=" not in img:
                fail(rel, "image without alt text")

        is_article = re.match(r"(workflows|vs)/[^/]+/index\.html$", rel)
        if is_article:
            for h in re.finditer(r"<h2[^>]*>(.*?)</h2>\s*<p>(.*?)</p>", text, re.S):
                h2 = strip_tags(h.group(1))
                if h2.endswith("?"):
                    wc = len(strip_tags(h.group(2)).split())
                    if not (45 <= wc <= 60):
                        fail(rel, f"answer under '{h2}' is {wc} words (need 45 to 60)")

    # Sitemap coverage
    sitemap = ET.parse(ROOT / "sitemap.xml").getroot()
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = {loc.text.replace(DOMAIN, "") for loc in sitemap.findall("s:url/s:loc", ns)}
    for path in sorted(indexable - locs):
        fail("sitemap.xml", f"missing indexable page {path}")
    for path in sorted(locs - indexable):
        fail("sitemap.xml", f"lists non-indexable or missing page {path}")

    # llms.txt coverage for articles
    llms = (ROOT / "llms.txt").read_text(encoding="utf-8")
    check_text("llms.txt", llms)
    for path in sorted(indexable):
        if re.match(r"/(workflows|vs)/[^/]+/$", path) and DOMAIN + path not in llms:
            fail("llms.txt", f"missing {path}")

    json.loads((ROOT / "content-queue.json").read_text(encoding="utf-8"))
    for md in (ROOT / "social-packs").glob("*.md"):
        check_text(md.relative_to(ROOT).as_posix(), md.read_text(encoding="utf-8"))
    # agent-ops files list the banned phrases on purpose, so only check dashes there.
    for md in (ROOT / "agent-ops").glob("*.md"):
        t = md.read_text(encoding="utf-8")
        if "\u2014" in t or "\u2013" in t:
            fail(md.relative_to(ROOT).as_posix(), "contains em or en dash")

    sync = subprocess.run([sys.executable, str(ROOT / "scripts" / "sync-layout.py"), "--check"], capture_output=True, text=True)
    if sync.returncode != 0:
        fail("layout", "navbar/footer out of sync; run python3 scripts/sync-layout.py")

    if errors:
        print(f"QA FAILED with {len(errors)} issue(s):")
        for e in errors:
            print(" -", e)
        sys.exit(1)
    print(f"QA PASSED: {len(pages)} pages, {len(indexable)} indexable, sitemap and llms.txt in sync.")


if __name__ == "__main__":
    main()
