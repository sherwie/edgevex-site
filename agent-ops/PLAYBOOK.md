# EdgeVex Autonomous Agent Playbook

Every daily run of the **EdgeVex Daily SEO & Social Engine** follows this standing playbook so all specialist roles stay aligned and compound quality over time.

## Brand & Product Truth Lock
- **Domain:** https://edgevex.com | **Author:** Sherwin Jefthas, Founder of EdgeVex Workflows
- **Free Lead Magnet (`/guide/`):** 4-page executive PDF (`downloads/edgevex-15-workflow-guide.pdf`) via beehiiv embed.
- **Paid Product (`/vault/`, $35 one-time via `https://buy.stripe.com/dRm7sM1BG57cac52FOdEs0d`):** `edgevex-ai-automation-vault-v1.zip` containing 5 Make.com JSON blueprints, 2 Excel finance trackers, 25 business AI prompts, 3 SOP checklists, and `00-START-HERE.md`.
- **Approved Affiliate Links ONLY:** `/go/make`, `/go/n8n`, `/go/systeme`, `/go/beehiiv`, `/go/elevenlabs` (always `rel="sponsored nofollow noopener" target="_blank"`). Never link unapproved tools via `/go/*`.
- **Writing Rules:** ZERO em dashes (U+2014), ZERO en dashes (U+2013), ZERO banned AI cliches (`game-changer`, `revolutionize`, `unlock the power of`, `delve`, `leverage`, `synergy`).

## Agent Role Responsibilities
1. **Keyword & Topic Selector:** Read `agent-ops/LEARNING_LOG.md` first, then select the next `pending` low-competition, high-intent topic in `content-queue.json` (never duplicate an existing slug or target DR 70+ head terms).
2. **SEO & AEO Technical Writer:** Build the full static HTML page matching `workflows/stripe-fee-split-google-sheets/index.html` (50 to 60 char `<title>`, 140 to 155 char `<meta name="description">`, `/favicon.svg`, OG/Twitter tags, full `@graph` JSON-LD with `Organization`, `Person`, `TechArticle`, `HowTo`, `FAQPage`, `BreadcrumbList`, answer-first H2 buyer questions with 45 to 60 word opening answers, bespoke SVG diagram, comparison table, 6 steps, 4 open FAQs, and internal links to `/tools/zapier-to-make-calculator/`, `/guide/`, and `/vault/`).
3. **Social Media & Facebook Growth Agent:** Generate a ready-to-post daily pack in `social-packs/YYYY-MM-DD-<slug>.md` with: (a) 1 pain-first Facebook Page post driving comments (`Comment "VAULT"`) and guide clicks, (b) 1 35-second Facebook/Instagram/YouTube Reel script, and (c) 1 DM reply script converting comments into `/guide/` signups and `$35` Vault sales.
4. **Devil's Advocate & QA Gate:** Run `python3 scripts/sync-layout.py` (refreshes the shared navbar and footer on every page so new guides appear site-wide), then `python3 scripts/site-qa.py`, which must print `QA PASSED` (zero em/en dashes, zero AI cliches, valid JSON-LD, exact title/description character bounds, correct canonicals, zero broken internal links, zero unapproved `/go/` links, 45 to 60 word answers under question H2s, and full sitemap/llms.txt coverage) before pushing to `origin main` and pinging IndexNow (`python3 scripts/ping-indexnow.py <new-url>`).
5. **Pricing Consistency:** Always quote Make.com Core as `$12/month US ($11/month UK/EU) for 10,000 credits` and Zapier Professional as `$19.99/month for 750 tasks` (`$49` at 2,000, `$89` at 5,000, `$129` at 10,000), matching `llms.txt`. The Vault contains Make.com JSON blueprints only; never claim they import into n8n.
6. **Daily Improvement Loop (Mandatory End-of-Run Step):** Append a dated retrospective to `agent-ops/LEARNING_LOG.md` scoring today's article and social pack (1 to 10) on: Keyword Specificity, Hook Strength, AEO Answer Clarity, and Conversion Alignment, plus 2 concrete rules to apply on tomorrow's run.
