---
name: repurpose-essay
description: >-
  Turns a PurelyBeingHuman Medium essay (or latest entries from medium-feed.json)
  into a ready-to-publish 7-asset weekly distribution pack (LinkedIn post,
  7-slide Instagram carousel, X thread, newsletter reflection, WhatsApp Channel
  note, 45-second video script, and matched book CTA). Use when the user asks to
  repurpose an article, create social media posts, draft a newsletter, or build
  a weekly marketing pack for PurelyBeingHuman.
---

# Repurpose Essay — PurelyBeingHuman Distribution Engine

Transform a single reflective essay into a cohesive multi-channel marketing pack aligned with PurelyBeingHuman's 4 pillars and book catalog.

## Steps

1. **Select Source Essay(s)**
   - If the user provides an essay title, URL, or text, use that.
   - Otherwise, read `medium-feed.json` and choose:
     - **1 Evergreen Inner-Life Essay** (highest broad share/save appeal — Reflection or Empathy pillar).
     - **1 Civic / Social Perspective Essay** (highest thought-leadership appeal — Responsibility or Dignity pillar), if available and recent.
   - **Instagram Carousel Niche Gate:** Generate Instagram carousels **only** for essays from `https://medium.com/purely-being-human` that strictly fit the core PurelyBeingHuman niche (reflection, mindfulness, emotional maturity, empathy, kindness, everyday ethics, accountability, human dignity). **Skip** breaking news, geopolitics, partisan politics, administrative complaints, and religious controversies when selecting carousel topics—if none of the latest 10 RSS items fit, pull an evergreen in-niche essay from the publication archive instead.
   - Normalize any ALL-CAPS title into clean **Title Case** in drafts (note the original title if it should be fixed on Medium).

2. **Classify & Match Book CTA**
   - Map each essay to one pillar from `AGENTS.md`: **Reflection**, **Empathy**, **Responsibility**, or **Dignity**.
   - Look up the best matching published book (and optional upcoming teaser) from `site-data.js` and grab its clean store link(s).

3. **Generate the 7-Asset Distribution Pack**
   For the primary essay, produce all 7 assets (calm, reflective, non-preachy voice — no hype emojis or clickbait):
   1. **LinkedIn Post (150–240 words):** Hook (story/question) → short breathing-room lines → practical takeaway → closing question. Put the article/book link in a separate *"First comment"* line to preserve feed reach.
   2. **Instagram Carousel (7 Slides):** Slide 1 (bold hook headline ≤ 8 words), Slides 2–5 (one crisp insight per slide, ≤ 22 words each), Slide 6 (single honest reflection question), Slide 7 (brand CTA: *"Read. Reflect. Respond. — @purelybeinghuman"* + book mention). Include visual note referencing `#f8f7f3` cream / `#0b1528` dark slate, `Newsreader` serif, `#a66045` terracotta accent.
   3. **X / Twitter Thread (5 Posts):** Punchy standalone opener + 3 key insights + final link/book post (each ≤ 270 chars).
   4. **Sunday Pause Newsletter Note (180–250 words):** Warm subject line + preview text + opening story + 1 reflection prompt to sit with this week + CTA to the Medium essay and matched book.
   5. **WhatsApp Channel Reflection (60–90 words):** Concise, warm, mobile-readable daily message + clean link.
   6. **45-Second Short Video / Reel Script:** Hook (0–4s) → core parable/idea (5–32s) → quiet takeaway + CTA (33–45s), with simple on-screen text cues.
   7. **Medium Distribution Checklist:** 2–3 best-fit large Medium publications to consider cross-submitting to + 5 relevant Medium tags + a 1-sentence footer CTA linking back to `https://medium.com/purely-being-human` and the matched book.

4. **Save Output & Verify**
   - Save the generated pack to `marketing/drafts/YYYY-MM-DD-<slug>.md` (create the directory if needed).
   - Confirm:
     - All links point to `medium.com/purely-being-human` (with hyphens) or valid URLs from `site-data.js`.
     - Zero duplicate `affid=` parameters in book links.
     - Headlines are in Title Case and match the essay's real ideas without inventing fabricated quotes or reviews.
