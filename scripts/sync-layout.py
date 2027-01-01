#!/usr/bin/env python3
"""Sync the shared EdgeVex navbar links and footer across every site page.

Usage:
    python3 scripts/sync-layout.py          # rewrite pages in place
    python3 scripts/sync-layout.py --check  # exit 1 if any page is out of sync

The footer "Workflows" column automatically lists the newest guides (by JSON-LD
datePublished), and the "Comparisons" column lists every /vs/ page, so new
articles appear site-wide after one run.
"""
import datetime
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXCLUDE_PARTS = {"reels-studio", "node_modules", ".git"}
FOOTER_WORKFLOW_LIMIT = 5
STRIPE_CHECKOUT = "https://buy.stripe.com/dRm7sM1BG57cac52FOdEs0d"

NAV_LINKS = [
    ("/workflows/", "Workflows"),
    ("/vs/", "Comparisons"),
    ("/tools/zapier-to-make-calculator/", "Calculator"),
    ("/guide/", "Free Guide"),
]

# Short footer labels. Pages not listed here fall back to their breadcrumb name.
SHORT_LABELS = {
    "/workflows/replace-zapier-polling-with-make-webhooks/": "Replace Zapier Polling",
    "/workflows/stripe-fee-split-google-sheets/": "Stripe Fee Split to Sheets",
    "/workflows/auto-triage-client-invoices/": "Invoice Auto-Triage",
    "/workflows/overdue-invoice-reminders-google-sheets/": "Overdue Invoice Reminders",
    "/workflows/weekly-cash-flow-digest-google-sheets/": "Weekly Cash-Flow Digest",
}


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


def article_meta(page):
    text = page.read_text(encoding="utf-8")
    published, crumb = "", ""
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S):
        data = json.loads(block)
        for node in data.get("@graph", [data]):
            if node.get("datePublished") and not published:
                published = node["datePublished"]
            if node.get("@type") == "BreadcrumbList":
                for item in node.get("itemListElement", []):
                    if item.get("position") == 3:
                        crumb = item.get("name", "")
    path = url_path(page)
    return {"path": path, "date": published, "label": SHORT_LABELS.get(path, crumb)}


def section_articles(section):
    items = [article_meta(p) for p in sorted((ROOT / section).glob("*/index.html"))]
    return sorted(items, key=lambda m: (m["date"], m["path"]), reverse=True)


def build_footer():
    workflows = section_articles("workflows")[:FOOTER_WORKFLOW_LIMIT]
    comparisons = section_articles("vs")
    priority = ["/vs/make-vs-zapier/", "/vs/make-vs-n8n/"]
    comparisons.sort(key=lambda m: (priority.index(m["path"]) if m["path"] in priority else len(priority), m["path"]))
    year = datetime.date.today().year

    def items(links):
        return "\n".join(f'            <li><a href="{h}">{l}</a></li>' for h, l in links)

    wf_links = [("/workflows/", "All Workflows")] + [(m["path"], m["label"]) for m in workflows]
    vs_links = [("/vs/", "All Comparisons")] + [(m["path"], m["label"]) for m in comparisons]

    return f"""<footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="/" class="brand" style="color:#FFFFFF;">
            <span class="brand__mark" aria-hidden="true">EV</span>
            <span>EdgeVex</span>
          </a>
          <p style="margin:0.85rem 0 0;font-size:0.86rem;max-width:28ch;color:var(--ink-inverse-secondary);">
            Automate the boring. Keep the edge. Practical B2B finance-ops and AI workflows.
          </p>
        </div>
        <div>
          <div class="footer__col-title">Product &amp; Tools</div>
          <ul class="footer__list">
            <li><a href="/vault/">The $35 Vault</a></li>
            <li><a href="/guide/">Free 15-Workflow Guide</a></li>
            <li><a href="/tools/zapier-to-make-calculator/">Zapier-to-Make Calculator</a></li>
            <li><a href="{STRIPE_CHECKOUT}" target="_blank" rel="noopener noreferrer">Direct Stripe Checkout</a></li>
          </ul>
        </div>
        <div>
          <div class="footer__col-title">Workflows</div>
          <ul class="footer__list">
{items(wf_links)}
          </ul>
        </div>
        <div>
          <div class="footer__col-title">Comparisons</div>
          <ul class="footer__list">
{items(vs_links)}
          </ul>
        </div>
        <div>
          <div class="footer__col-title">Legal &amp; Contact</div>
          <ul class="footer__list">
            <li><a href="/disclosure.html">Affiliate Disclosure</a></li>
            <li><a href="/privacy.html">Privacy Policy</a></li>
            <li><a href="/terms.html">Terms of Service</a></li>
            <li><a href="mailto:hello@edgevex.com">hello@edgevex.com</a></li>
          </ul>
        </div>
      </div>
      <div class="footer__bottom">
        <div>Copyright {year} EdgeVex Workflows. Founded by Sherwin Jefthas. All rights reserved.</div>
        <div>EdgeVex.com is an independent B2B finance-ops and AI workflow automation publisher and is not affiliated with any sports-betting, gambling, investment, tax, or financial-advisory service.</div>
      </div>
    </div>
  </footer>"""


def nav_links_html(path, indent):
    current = next((h for h, _ in NAV_LINKS if path.startswith(h)), None)
    lines = []
    for href, label in NAV_LINKS:
        attr = ' aria-current="page"' if href == current else ""
        lines.append(f'{indent}<a href="{href}" class="nav-link"{attr}>{label}</a>')
    return "\n".join(lines)


def sync_page(page, footer):
    text = page.read_text(encoding="utf-8")
    path = url_path(page)
    new = re.sub(
        r'(<nav class="nav-center" aria-label="Primary">).*?(</nav>)',
        lambda m: m.group(1) + "\n" + nav_links_html(path, " " * 8) + "\n      " + m.group(2),
        text, count=1, flags=re.S,
    )
    new = re.sub(
        r'(<div class="mobile-drawer" id="mobile-nav">)\s*(?:<a href="[^"]*" class="nav-link"[^>]*>[^<]*</a>\s*)+',
        lambda m: m.group(1) + "\n" + nav_links_html(path, " " * 6) + "\n      ",
        new, count=1, flags=re.S,
    )
    new = re.sub(r'<footer class="footer">.*?</footer>', lambda m: footer, new, count=1, flags=re.S)
    return text, new


def main():
    check_only = "--check" in sys.argv
    footer = build_footer()
    changed = []
    for page in site_pages():
        old, new = sync_page(page, footer)
        if old != new:
            changed.append(page.relative_to(ROOT).as_posix())
            if not check_only:
                page.write_text(new, encoding="utf-8")
    verb = "Out of sync" if check_only else "Synced"
    for rel in changed:
        print(f"{verb}: {rel}")
    print(f"{len(changed)} page(s) {'need syncing' if check_only else 'updated'}.")
    if check_only and changed:
        sys.exit(1)


if __name__ == "__main__":
    main()
