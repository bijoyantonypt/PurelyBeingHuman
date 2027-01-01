import fs from 'fs';
import path from 'path';

const root = process.cwd();
const findings = [];

const add = (level, category, message) => findings.push({ level, category, message });
const readText = (rel) => {
  const full = path.join(root, rel);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
};

// 1. Inspect index.html SEO, identity & UX essentials
const indexHtml = readText('index.html');
if (!indexHtml) {
  add('ERROR', 'Files', 'index.html is missing.');
} else {
  if (!/rel=["'](?:shortcut )?icon["']/i.test(indexHtml)) {
    add('ERROR', 'SEO/UX', 'index.html is missing a <link rel="icon"> favicon declaration (causes 404 on /favicon.ico).');
  }
  if (!/property=["']og:title["']/i.test(indexHtml)) {
    add('ERROR', 'SEO', 'index.html is missing Open Graph meta tags (og:title, og:description, og:image).');
  }
  if (!/name=["']twitter:card["']/i.test(indexHtml)) {
    add('WARN', 'SEO', 'index.html is missing Twitter Card meta tags.');
  }
  if (!/rel=["']canonical["']/i.test(indexHtml)) {
    add('WARN', 'SEO', 'index.html is missing a <link rel="canonical"> tag.');
  }
  if (!/application\/ld\+json/i.test(indexHtml)) {
    add('WARN', 'SEO', 'index.html is missing JSON-LD structured data (Person / Book schema).');
  }
  if (!/Tomy/i.test(indexHtml)) {
    add('WARN', 'Brand', 'index.html does not mention author name (Tomy G Poovattil).');
  }
  if (!/<form\b/i.test(indexHtml) && !/newsletter|substack|mailerlite|beehiiv/i.test(indexHtml)) {
    add('WARN', 'Growth', 'index.html has no newsletter/email capture form.');
  }
  if (!/articles\.html/i.test(indexHtml)) {
    add('WARN', 'UX', 'index.html has no link to articles.html (orphaned archive page).');
  }
  if (/href=["']#articles["'][^>]*>\s*Read on Medium\s*</i.test(indexHtml)) {
    add('WARN', 'UX', 'Hero CTA says "Read on Medium" but links internally to #articles.');
  }
}

// 2. Inspect articles.html parity with index.html
const articlesHtml = readText('articles.html');
if (!articlesHtml) {
  add('WARN', 'Files', 'articles.html is missing.');
} else {
  if (!/Newsreader/i.test(articlesHtml) || !/DM\+Sans/i.test(articlesHtml)) {
    add('WARN', 'Parity', 'articles.html does not load matching Google Fonts (DM Sans + Newsreader).');
  }
  if (!/id=["']themeToggle["']/i.test(articlesHtml)) {
    add('WARN', 'Parity', 'articles.html is missing the dark mode toggle (#themeToggle).');
  }
  if (!/rel=["'](?:shortcut )?icon["']/i.test(articlesHtml)) {
    add('WARN', 'SEO/UX', 'articles.html is missing a favicon link.');
  }
}

// 3. Inspect sitemap.xml and robots.txt
if (!fs.existsSync(path.join(root, 'sitemap.xml'))) {
  add('WARN', 'SEO', 'sitemap.xml is missing.');
}
if (!fs.existsSync(path.join(root, 'robots.txt'))) {
  add('WARN', 'SEO', 'robots.txt is missing.');
}

// 4. Inspect site-data.js links & consistency
const siteData = readText('site-data.js');
if (siteData) {
  const dupAffid = (siteData.match(/affid=editornoti&affid=editornoti/g) || []).length;
  if (dupAffid > 0) {
    add('WARN', 'Links', `site-data.js has ${dupAffid} Flipkart URL(s) with duplicate affid=editornoti parameter.`);
  }
  if (/medium\.com\/purelybeinghuman\b/i.test(siteData)) {
    add('ERROR', 'Links', 'site-data.js uses wrong Medium slug "medium.com/purelybeinghuman" (should be "medium.com/purely-being-human").');
  }
  if (/amazon\.[^'"]+\/ref=sr_/i.test(siteData)) {
    add('WARN', 'Links', 'site-data.js contains messy Amazon search-result URL(s) instead of canonical /dp/ URLs.');
  }
  if (/'NotionPress'|"NotionPress"/.test(siteData)) {
    add('WARN', 'Brand', 'site-data.js mixes "NotionPress" and "Notion Press" store labels.');
  }
}

// 5. Inspect script.js & styles.css class parity + escaping
const scriptJs = readText('script.js');
const stylesCss = readText('styles.css');
if (scriptJs && stylesCss) {
  if (/class=["']badge["']/.test(scriptJs) && !/\.badge\b/.test(stylesCss)) {
    add('WARN', 'CSS', 'script.js renders class="badge" which is not styled in styles.css (styles.css defines .upcoming-status).');
  }
  if (/class=["']book-price["']/.test(scriptJs) && !/\.book-price\b/.test(stylesCss)) {
    add('WARN', 'CSS', 'script.js renders class="book-price" which is not styled in styles.css.');
  }
  if (/\.book-description\b/.test(stylesCss) && !/book-description/.test(scriptJs)) {
    add('WARN', 'CSS', 'styles.css styles .book-description, but script.js never applies that class.');
  }
  if (!/function\s+escapeHtml|const\s+escapeHtml|function\s+escapeAttr|const\s+escapeAttr/.test(scriptJs)) {
    add('WARN', 'Security', 'script.js interpolates dynamic book/article strings into innerHTML without an HTML-escape helper.');
  }
  if (!/onerror|article-cover/i.test(scriptJs)) {
    add('WARN', 'UX', 'script.js has no onerror image fallback or branded typographic cover for article thumbnails.');
  }
}

// 6. Inspect medium-feed.json freshness & headline casing
const feedRaw = readText('medium-feed.json');
if (!feedRaw) {
  add('ERROR', 'Feed', 'medium-feed.json is missing.');
} else {
  try {
    const feed = JSON.parse(feedRaw);
    const articles = Array.isArray(feed.articles) ? feed.articles : [];
    const fetchedAt = feed.fetchedAt ? new Date(feed.fetchedAt) : null;
    if (articles.length === 0) {
      add('ERROR', 'Feed', 'medium-feed.json has 0 articles.');
    }
    if (fetchedAt) {
      const ageDays = (Date.now() - fetchedAt.getTime()) / (1000 * 60 * 60 * 24);
      if (ageDays > 3) {
        add('WARN', 'Feed', `medium-feed.json is ${ageDays.toFixed(1)} days old (last fetched ${feed.fetchedAt}).`);
      }
    }
    const allCapsTitles = articles.filter((a) => {
      const letters = (a.title || '').replace(/[^A-Za-z]/g, '');
      return letters.length >= 10 && letters === letters.toUpperCase();
    });
    if (allCapsTitles.length > 0) {
      add('WARN', 'Editorial', `${allCapsTitles.length}/${articles.length} Medium article titles are ALL CAPS (flag for Title Case cleanup): ${allCapsTitles.map((a) => `"${a.title}"`).join(', ')}`);
    }
  } catch (err) {
    add('ERROR', 'Feed', `medium-feed.json is invalid JSON: ${err.message}`);
  }
}

// 7. Inspect Book_Images sizes & actual magic bytes
const imgDir = path.join(root, 'Book_Images');
if (fs.existsSync(imgDir)) {
  for (const name of fs.readdirSync(imgDir).sort()) {
    const full = path.join(imgDir, name);
    const stat = fs.statSync(full);
    if (!stat.isFile()) continue;
    const kb = stat.size / 1024;
    if (kb > 200 && /\.(png|jpe?g|webp)$/i.test(name)) {
      add('WARN', 'Performance', `Book_Images/${name} is ${kb.toFixed(0)} KB (target < 150 KB; convert to WebP).`);
    }
    const fd = fs.openSync(full, 'r');
    const buf = Buffer.alloc(12);
    fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);
    const isWebp = buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP';
    if (isWebp && !/\.webp$/i.test(name)) {
      add('WARN', 'Assets', `Book_Images/${name} contains WebP bytes but has a mismatched file extension.`);
    }
  }
}

// 8. Check exposed legacy/non-static files when deploying root (path: .)
const pagesYml = readText('.github/workflows/pages.yml') || '';
if (/path:\s*\.\s*$/m.test(pagesYml)) {
  const exposed = ['Website.docx', '.env.local.example', 'app', 'components', 'netlify.toml', 'next.config.js']
    .filter((item) => fs.existsSync(path.join(root, item)));
  if (exposed.length > 0) {
    add('WARN', 'Hygiene', `pages.yml publishes repo root (path: .), exposing: ${exposed.join(', ')}.`);
  }
}

// Print report
const errors = findings.filter((f) => f.level === 'ERROR');
const warns = findings.filter((f) => f.level === 'WARN');

console.log(`PurelyBeingHuman Site Audit — ${errors.length} error(s), ${warns.length} warning(s)\n`);
for (const item of findings) {
  console.log(`[${item.level}] [${item.category}] ${item.message}`);
}

process.exit(errors.length > 0 ? 1 : 0);
