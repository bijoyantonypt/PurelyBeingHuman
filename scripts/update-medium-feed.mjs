import fs from 'fs';
import path from 'path';

const publicationUrl = 'https://medium.com/purely-being-human';
const rssUrl = 'https://medium.com/feed/purely-being-human';
const outputPath = path.join(process.cwd(), 'medium-feed.json');
const earliestAllowedDate = new Date('2026-04-23T00:00:00.000Z');

function normalizeText(value) {
  return decodeXmlEntities(String(value || ''))
    .replace(/&nbsp;/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractRssTag(xmlText, tagName) {
  const escapedTagName = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = xmlText.match(
    new RegExp(`<${escapedTagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escapedTagName}\\s*>`, 'i')
  );
  return match ? match[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim() : '';
}

function decodeXmlEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, codePoint) => String.fromCodePoint(Number(codePoint)))
    .replace(/&#x([0-9a-f]+);/gi, (_, codePoint) => String.fromCodePoint(parseInt(codePoint, 16)));
}

function cleanArticleUrl(rawUrl) {
  try {
    const parsed = new URL(decodeXmlEntities(rawUrl));
    parsed.searchParams.delete('source');
    return parsed.toString();
  } catch {
    return decodeXmlEntities(rawUrl);
  }
}

function parsePublishedDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function estimateReadTime(htmlContent) {
  const words = normalizeText(htmlContent).split(/\s+/).filter(Boolean).length;
  if (words < 50) return '';
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

function loadExistingArticles() {
  if (!fs.existsSync(outputPath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
    if (!Array.isArray(raw.articles)) return [];
    return raw.articles
      .filter((a) => a && a.title && a.url)
      .map((a) => ({
        title: a.title,
        url: cleanArticleUrl(a.url),
        publishedAt: a.publishedAt || null,
        summary: a.summary || '',
        ...(a.readTime ? { readTime: a.readTime } : {}),
        ...(a.image ? { image: a.image } : {}),
      }));
  } catch {
    return [];
  }
}

async function fetchLatestArticles() {
  const response = await fetch(rssUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      Accept: 'application/rss+xml,application/xml,text/xml;q=0.9,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    throw new Error(`Medium RSS request failed with status ${response.status}`);
  }

  const rssText = await response.text();
  const rssItems = [...rssText.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)];
  if (!rssText.includes('<rss') || rssItems.length === 0) {
    throw new Error('Medium RSS response did not contain any articles');
  }

  return rssItems
    .map(([, item]) => {
      const content = extractRssTag(item, 'content:encoded') || extractRssTag(item, 'description');
      const imageTag = content.match(/<img\b[^>]*>/i)?.[0] || '';
      const image = imageTag.match(/\bsrc=["']([^"']+)["']/i)?.[1] || '';
      const firstParagraph = content.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '';
      const readTime = estimateReadTime(content);

      return {
        title: normalizeText(extractRssTag(item, 'title')),
        url: cleanArticleUrl(extractRssTag(item, 'link')),
        publishedAt: parsePublishedDate(decodeXmlEntities(extractRssTag(item, 'pubDate'))),
        summary: normalizeText(firstParagraph || content),
        ...(readTime ? { readTime } : {}),
        ...(image ? { image: decodeXmlEntities(image) } : {}),
      };
    })
    .filter((article) => article.title && article.url)
    .filter((article) => {
      const publishedAt = article.publishedAt ? new Date(article.publishedAt) : null;
      return !publishedAt || publishedAt >= earliestAllowedDate;
    });
}

try {
  const existing = loadExistingArticles();
  const latest = await fetchLatestArticles();

  // Merge by canonical URL so essays older than Medium's 10-item RSS window stay archived
  const merged = new Map();
  for (const article of existing) {
    merged.set(article.url, article);
  }
  for (const article of latest) {
    const prev = merged.get(article.url) || {};
    merged.set(article.url, { ...prev, ...article });
  }

  const articles = Array.from(merged.values()).sort((a, b) => {
    const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return bTime - aTime;
  });

  const payload = {
    publicationUrl,
    fetchedAt: new Date().toISOString(),
    articles,
  };

  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`Archived ${articles.length} total articles (${latest.length} from latest RSS) to ${outputPath}`);
} catch (error) {
  console.error('Unable to fetch Medium publication data:', error.message);
  process.exit(1);
}
