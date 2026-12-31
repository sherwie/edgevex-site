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
4. **Devil's Advocate & QA Gate:** Run automated validation checking zero em/en dashes, zero AI cliches, valid JSON-LD, exact title/description character bounds, zero broken internal links, and zero unapproved `/go/` links before pushing to `origin main` and pinging IndexNow (`python3 scripts/ping-indexnow.py`).
5. **Daily Improvement Loop (Mandatory End-of-Run Step):** Append a dated retrospective to `agent-ops/LEARNING_LOG.md` scoring today's article and social pack (1 to 10) on: Keyword Specificity, Hook Strength, AEO Answer Clarity, and Conversion Alignment, plus 2 concrete rules to apply on tomorrow's run.
