---
name: pbh-carousel-studio
description: >-
  Dedicated studio workflow for designing and generating animated, non-PPT
  editorial Instagram carousels for @purelybeinghuman using ONLY in-niche essays
  published in https://medium.com/purely-being-human. Includes 3 painterly
  atmospheric templates (Twilight Water, Morning Linen, Misty Dawn), seamless
  follow-the-line golden thread, floating dust motes, varied poetic typography,
  and 2026 Instagram rules (DM-share closing prompts, max 5 hashtags, approval
  before posting). Use whenever working on PurelyBeingHuman Instagram carousels,
  animated templates, or visual story slides.
---

# PurelyBeingHuman — Animated Instagram Carousel Studio

Build quiet, film-like, literary Instagram carousels (`1080×1350`, 4:5 portrait) that feel like opening a handmade journal or pausing inside a calm film frame—**never** a corporate PowerPoint deck.

## Non-Negotiable Brand & Content Rules

1. **Strict Niche Filter:**
   - Source **only** essays published in `https://medium.com/purely-being-human` (always hyphenated).
   - Include **only** core human-values themes: self-awareness, emotional maturity, reflection, mindfulness, empathy, kindness, everyday ethics, personal accountability, and human dignity.
   - **Exclude** breaking news, geopolitics, partisan politics, administrative disputes, and religious controversies.
2. **Never Auto-Post:** Always present generated templates/slides/captions for user review and explicit approval before publishing anywhere.
3. **Never Make It Look Like a PPT:**
   - **FORBIDDEN:** top header bars, slide-counter corner boxes, horizontal divider bars above headlines, pill buttons, bullet lists, boxy containers, and identical repeating layouts across slides.
   - **REQUIRED:** atmospheric painterly background texture (`marketing/templates/assets/`), organic negative space, subtle film grain & moving warm light leak, varied text placement/scale per slide, and a delicate continuous golden SVG thread (`follow-the-line`) curving seamlessly across adjacent slides.
4. **2026 Instagram Distribution Standards:**
   - Format: `1080×1350` (4:5). Prefer **mixed-media**: animated looping **MP4 Slide 1** (slow Ken Burns drift + gentle floating dust motes) + still atmospheric follow-on slides (or animated loops if requested).
   - Every slide should carry its own quiet emotional value (Instagram re-serves skipped carousels starting on a middle slide).
   - Closing slide: invite a **DM share** or quiet reflection question (*"send this to someone carrying yesterday"*)—DM sends weigh 3–5× more than likes.
   - Captions: keyword-rich poetic narrative, **maximum 5 hashtags**.
   - Book CTA: pair naturally with the matching book from `site-data.js` (canonical clean URL, zero duplicate `affid=` params).

## Available Painterly Assets (in Repository)

Located at `marketing/templates/assets/` (all `1080×1350` WebP, zero text):
- `twilight.webp` (79 KB) — Oil-painted dusk sky over still indigo water, warm amber horizon. Best for **Reflection** / inward calm. Cream text `#f7f3eb`, accent `#e5b08d`.
- `linen.webp` (85 KB) — Handmade warm cream cotton paper with olive-branch sunlight shadow. Best for **Empathy** / human stories. Ink text `#27231e`, accent `#9b563a`.
- `mist.webp` (58 KB) — Analog-film misty blue-grey hills at sunrise, warm champagne fog. Best for **Dignity / Responsibility** / perspective. Slate text `#1d2730` upper, cream `#f7f3eb` lower valley watermark, accent `#8f4e34`.

## Slide Pacing Arc (5–7 Slides)

1. **Cover (Animated MP4):** Big poetic serif hook + quiet italic whisper + subtle `turn the page →`.
2. **Story Beat (Offset Top-Left):** Roman numeral `i.` + crisp opening parable lines.
3. **Shift / Pull Quote (Centered Italic):** One unforgettable line floating in open space.
4. **Contrast or Anchor Detail (Asymmetric):** One striking number or image (e.g., `86,400` seconds, Space `A-7`, windshield vs. mirror).
5. **Quiet Truth / Practice (Optional Slides 5–6):** Short lived takeaway or gentle prompt.
6. **Closing Question:** Centered reflection question + DM-share nudge + understated `@purelybeinghuman` signature & subtle book mention.

## Workflow

1. Read `AGENTS.md`, `site-data.js`, and `marketing/templates/CAROUSEL_HANDOFF.md` before designing.
2. Confirm the user's chosen template mood(s) and motion preferences before batch-generating multiple carousels.
3. Build output under `marketing/carousels/<slug>/` with captions in `captions.md` (≤ 5 hashtags) and stage a visual preview artifact for user approval.
