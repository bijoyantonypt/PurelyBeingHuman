# PurelyBeingHuman

Static author website for **Tomy G Poovattil** — practical philosophy, six published books, upcoming titles, and articles synced from [Purely Being Human on Medium](https://medium.com/purely-being-human).

**Live site:** [bijoyantonypt.github.io/PurelyBeingHuman](https://bijoyantonypt.github.io/PurelyBeingHuman/)

## Project Structure

```text
PurelyBeingHuman/
├── index.html                        # Main landing page
├── articles.html                     # Searchable, pillar-filtered article archive
├── styles.css                        # Brand design tokens, light/dark themes, responsive layout
├── script.js                         # Safe rendering, Title Case cleanup, filters, theme toggle
├── site-data.js                      # Brand config, 6 published + 4 upcoming books, fallback articles
├── medium-feed.json                  # Daily archived Medium RSS feed
├── Book_Images/                      # Optimized WebP book covers, brand mark, photo
├── favicon.svg / favicon-32.png      # Site icons
├── og-image.png                      # 1200×630 Open Graph share image
├── sitemap.xml / robots.txt          # Search engine discovery
├── scripts/update-medium-feed.mjs    # Zero-dependency Medium RSS archiver
├── .github/workflows/
│   ├── medium-feed.yml               # Runs daily at 6:00 AM IST (00:30 UTC)
│   └── pages.yml                     # Stages only public static assets into _site/ & deploys
├── AGENTS.md                         # Always-on brand & technical rules for Antigravity agents
└── .agents/skills/                   # Reusable agent skills (repurpose, audit, book launch)
```

## Run Locally

```bash
npm start
```

Open `http://localhost:3000`.

## Refresh Medium Feed Manually

```bash
node scripts/update-medium-feed.mjs
```

The script merges new RSS posts into `medium-feed.json` by canonical URL so older evergreen articles stay archived beyond Medium's 10-item RSS limit.

## Run Website Audit

```bash
node .agents/skills/site-audit-sync/scripts/audit-site.mjs
```

## Contact

- Medium: [medium.com/purely-being-human](https://medium.com/purely-being-human)
- Instagram: [@purelybeinghuman](https://www.instagram.com/purelybeinghuman/)
- Email: contact@purelybeinghuman.com
