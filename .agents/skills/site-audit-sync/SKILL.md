---
name: site-audit-sync
description: >-
  Runs an automated health, SEO, asset, link, and Medium feed audit on the
  PurelyBeingHuman static website repository. Use when checking website quality,
  auditing links/images/SEO, reviewing GitHub Pages or Medium feed sync health,
  or preparing maintenance fixes.
---

# Site Audit & Sync — PurelyBeingHuman QA Automation

Audit the static website, book catalog data, Medium feed JSON, and images before deploying or during weekly maintenance.

## Steps

1. **Run the Automated Audit Script**
   Execute:
   ```bash
   node .agents/skills/site-audit-sync/scripts/audit-site.mjs
   ```
   Review every `[ERROR]` and `[WARN]` reported in stdout.

2. **Check GitHub Actions & Live Sync (when `gh` is available)**
   ```bash
   gh run list -R bijoyantonypt/PurelyBeingHuman -L 10
   ```
   Flag any failed `Update Medium publication feed` or `Deploy static site to GitHub Pages` runs.

3. **Prioritize & Summarize Findings**
   Group results into:
   - **P0 (Broken / User-Facing Bugs):** Wrong Medium URLs, missing `favicon.ico`/SEO tags, broken feed sync, HTML escaping risks, dropped article fields.
   - **P1 (Brand / UX Polish):** ALL-CAPS article headlines, inconsistent `articles.html` fonts/header, oversized or mislabeled images, CSS class mismatches.
   - **P2 (Hygiene / Data Cleanup):** Duplicate affiliate params, messy Amazon search URLs, legacy Next.js files or `.docx` exposed on GitHub Pages.

4. **Apply Fixes Only When Requested**
   - If the user asked for an audit/report only, do not mutate site HTML/CSS/JS—present the report and top 2 concrete next actions.
   - If the user asked to fix issues, apply minimal targeted edits and re-run `audit-site.mjs` to confirm errors decreased or cleared.
