# PurelyBeingHuman — Brand & Repository Agent Rules

These rules apply to all Antigravity agents working on `PurelyBeingHuman`.

## 1. Brand Identity
- **Brand:** PurelyBeingHuman
- **Author:** Tomy G Poovattil
- **Medium Publication:** `https://medium.com/purely-being-human` (always include hyphens; never `medium.com/purelybeinghuman`).
- **Website (current):** `https://bijoyantonypt.github.io/PurelyBeingHuman/` (target custom domain: `https://purelybeinghuman.com`).
- **Core Tagline:** *Read | Reflect | Understand | Transform* (short social mantra: *Read. Reflect. Respond.*).
- **Mission:** Practical philosophy for living a more conscious, empathetic, accountable, and humane life.

## 2. Voice & Editorial Standards
- **Tone:** Calm, reflective, honest, grounded, human-first. Never preachy, angry, partisan, manipulative, or clickbaity.
- **Headlines:** Always use **Title Case** in generated copy and website cards. Flag any ALL-CAPS Medium titles for human cleanup.
- **Storytelling Style:** Open with an everyday observation, parable, or single honest question—then connect personal growth to social responsibility.
- **Instagram Carousel Niche Filter:** Create Instagram carousels **only** for essays published in `https://medium.com/purely-being-human` that fit the core human-values niche (self-awareness, emotional maturity, reflection, empathy, kindness, everyday ethics, personal accountability, and human dignity). Exclude breaking news, geopolitics, partisan politics, administrative disputes, and religious controversies from Instagram carousels.
- **Visual Brand Tokens:** Light background `#f8f7f3`, Dark background `#0b1528`, Terracotta accent `#a66045`, Serif display font `Newsreader`, Body font `DM Sans`.

## 3. Four-Pillar Content Architecture
Always classify essays, social posts, and promotions under one of the four pillars and pair with a relevant book CTA:

1. **Reflection** — *Pause before you react*
   - Published: *Reaction to Response*, *Anger*
   - Upcoming: *The Mirror Within*
2. **Empathy** — *See the human first*
   - Published: *Empathy Revolution*
   - Upcoming: *The Invisible Thread*
3. **Responsibility** — *Small shifts, civic courage*
   - Published: *Accountability*, *Redefining Neutrality*
   - Upcoming: *Micro Shifts – Macro Impact*
4. **Dignity** — *Protect what makes us human*
   - Published: *Hatred*
   - Upcoming: *Privacy and Human Dignity in a World Controlled by Corporations*

## 4. Technical Guardrails for Website Edits
- This is a **zero-build static site** deployed directly to GitHub Pages via `.github/workflows/pages.yml`. Do not reintroduce Next.js build steps unless explicitly asked.
- `index.html` and `articles.html` must stay visually synchronized (same Google Fonts `DM Sans` + `Newsreader`, same header/footer copy, dark mode toggle, favicon, and SEO meta tags).
- Escape dynamic strings from `medium-feed.json` before inserting into `innerHTML`.
- Keep all book store links clean (no duplicate `affid=` query params, canonical Amazon `/dp/` URLs, consistent store label `"Notion Press"`).
- Optimize images for web (prefer WebP, keep covers under ~150 KB, never rename WebP bytes to `.png`).
- **Safety:** Do not commit secrets, auto-publish posts to external social accounts, or push directly to `main` without user approval.
