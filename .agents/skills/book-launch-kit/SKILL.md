---
name: book-launch-kit
description: >-
  Builds a 45-day launch and promotion kit for an upcoming PurelyBeingHuman book
  (The Mirror Within, The Invisible Thread, Micro Shifts – Macro Impact, or
  Privacy and Human Dignity in a World Controlled by Corporations), including
  teaser calendar, Amazon/Flipkart blurb copy, Early Reader (ARC) outreach
  emails, press note, and website update snippet. Use when the user prepares to
  announce, pre-order, or launch a book.
---

# Book Launch Kit — PurelyBeingHuman

Create a calm, values-first 45-day launch campaign that converts essay readers and book clubs into loyal buyers and honest reviewers.

## Steps

1. **Identify the Book & Pillar**
   Confirm the target book and map it to its pillar in `AGENTS.md`:
   - *The Mirror Within* → **Reflection**
   - *The Invisible Thread* → **Empathy**
   - *Micro Shifts – Macro Impact* → **Responsibility**
   - *Privacy and Human Dignity in a World Controlled by Corporations* → **Dignity**

2. **Generate the Launch Kit**
   Produce a structured Markdown file at `marketing/launches/<book-slug>-launch-kit.md`:
   - **Positioning One-Liner & Retail Blurb** (Amazon / Flipkart / Notion Press ready, clean paragraphs + bullet takeaways, zero hype claims).
   - **Back-Page QR Code CTA Copy** (directing print/ebook readers to `https://purelybeinghuman.com` for free reflection guide + honest review link).
   - **45-Day Rollout Calendar:**
     - Days 1–20 (*Tease*): 3 reflective essays/excerpts tied to the book's theme + email waitlist CTA.
     - Days 21–35 (*Build*): Cover reveal carousel, "Why I wrote this book" personal note from Tomy G Poovattil, Early Reader Circle invite.
     - Days 36–45 (*Launch*): Launch day announcement across LinkedIn, Medium, Newsletter, WhatsApp Channel, Instagram, and X + Day 7 honest-reflection reminder.
   - **Outreach Templates** (concise, personalized, non-spammy):
     - Early Reader / ARC invite (10–25 trusted readers who give honest reviews).
     - College literary club / HR / leadership trainer speaking pitch.
     - Indian indie book reviewer / podcast pitch.
   - **Website Update Snippet** (ready-to-merge `site-data.js` entry moving the book from `upcomingBooks` → `books`, using canonical Amazon `/dp/` URLs and clean Flipkart/Notion Press labels).

3. **Safety & Quality Check**
   - Never fabricate testimonials, review counts, release dates, or ISBNs—mark unknown fields clearly as `[TBD: ...]`.
   - Keep tone consistent with `AGENTS.md` (grounded, reflective, human-first).
