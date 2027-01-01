import fs from 'fs';
import path from 'path';

const publicationUrl = 'https://medium.com/purely-being-human';
const rssUrl = 'https://medium.com/feed/purely-being-human';
const outputPath = path.join(process.cwd(), 'medium-feed.json');
const earliestAllowedDate = new Date('2026-04-18T00:00:00.000Z');

const CATEGORY_RULES = [
  ['caracas', 'Responsibility', 'Global Ethics & Peace'],
  ['cost of war', 'Responsibility', 'Global Ethics & Peace'],
  ['america first', 'Responsibility', 'Global Ethics & Peace'],
  ['world holds its breath', 'Responsibility', 'Global Ethics & Peace'],
  ['administration becomes', 'Responsibility', 'Governance & Accountability'],
  ['justice must not only', 'Responsibility', 'Governance & Accountability'],
  ['accountab', 'Responsibility', 'Governance & Accountability'],
  ['delimitation', 'Responsibility', 'Democracy & Civic Courage'],
  ['glorify criminals', 'Responsibility', 'Democracy & Civic Courage'],
  ['ballot is defeated', 'Responsibility', 'Democracy & Civic Courage'],
  ['voters speak', 'Responsibility', 'Democracy & Civic Courage'],
  ['elections become', 'Responsibility', 'Democracy & Civic Courage'],
  ['institutions stop listening', 'Responsibility', 'Democracy & Civic Courage'],
  ['citizens rise', 'Responsibility', 'Democracy & Civic Courage'],
  ['courage to speak up', 'Responsibility', 'Democracy & Civic Courage'],
  ['democracy under pressure', 'Responsibility', 'Democracy & Civic Courage'],
  ['neutralit', 'Responsibility', 'Democracy & Civic Courage'],
  ['demonetisation', 'Responsibility', 'Policy & Public Conscience'],
  ['ethanol blending', 'Responsibility', 'Policy & Public Conscience'],
  ['trickle-down', 'Responsibility', 'Policy & Public Conscience'],
  ['cancer, commerce', 'Dignity', 'Human Rights & Equality'],
  ['adivasi', 'Dignity', 'Human Rights & Equality'],
  ['when the poor die', 'Dignity', 'Human Rights & Equality'],
  ['ambedkar', 'Dignity', 'Human Rights & Equality'],
  ['caste', 'Dignity', 'Human Rights & Equality'],
  ['privacy', 'Dignity', 'Human Rights & Equality'],
  ['christmas', 'Dignity', 'Unity & Cultural Dignity'],
  ['faith becomes', 'Dignity', 'Unity & Cultural Dignity'],
  ['fairness: when beauty', 'Dignity', 'Modern Life & Attention'],
  ['dopamine', 'Dignity', 'Modern Life & Attention'],
  ['fool’s paradise', 'Dignity', 'Modern Life & Attention'],
  ["fool's paradise", 'Dignity', 'Modern Life & Attention'],
  ['social media', 'Dignity', 'Modern Life & Attention'],
  ['parking slot', 'Empathy', 'Compassion in Action'],
  ['small knock', 'Empathy', 'Compassion in Action'],
  ['compassion', 'Empathy', 'Compassion in Action'],
  ['empath', 'Empathy', 'Compassion in Action'],
  ['before you judge', 'Empathy', 'Understanding Others'],
  ['mirror in other', 'Empathy', 'Understanding Others'],
  ['raising sons', 'Empathy', 'Family & Upbringing'],
  ['love without limits', 'Empathy', 'Family & Upbringing'],
  ['beyond comfort', 'Empathy', 'Family & Upbringing'],
  ['children', 'Empathy', 'Family & Upbringing'],
  ['wheel of life', 'Reflection', 'Mindfulness & Presence'],
  ['exists only in this moment', 'Reflection', 'Mindfulness & Presence'],
  ['slow joy', 'Reflection', 'Mindfulness & Presence'],
  ['pleasure vs happiness', 'Reflection', 'Mindfulness & Presence'],
  ['compound effect', 'Reflection', 'Self-Awareness & Habits'],
  ['when “no” becomes', 'Reflection', 'Self-Awareness & Habits'],
  ['when "no" becomes', 'Reflection', 'Self-Awareness & Habits'],
  ['power of one question', 'Reflection', 'Self-Awareness & Habits'],
  ['ikigai', 'Reflection', 'Self-Awareness & Habits'],
  ['greatest enemy lives within', 'Reflection', 'Inner Growth & Ego'],
  ['ego within', 'Reflection', 'Inner Growth & Ego'],
  ['anger', 'Reflection', 'Inner Growth & Ego'],
  ['lost key under the streetlight', 'Reflection', 'Critical Thinking'],
  ['missing buffalo', 'Reflection', 'Critical Thinking'],
  ['knowing is not understanding', 'Reflection', 'Critical Thinking'],
  ['thinking fast, living blind', 'Reflection', 'Critical Thinking'],
];

function classifyEssay(title, summary) {
  const haystack = `${title || ''} ${summary || ''}`.toLowerCase();
  for (const [kw, pillar, subtopic] of CATEGORY_RULES) {
    if (haystack.includes(kw)) {
      return { pillar, subtopic };
    }
  }
  return { pillar: 'Reflection', subtopic: 'Self-Awareness & Habits' };
}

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

function extractFirstImage(htmlContent) {
  const matches = String(htmlContent || '').matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi);
  for (const [, rawSrc] of matches) {
    const src = decodeXmlEntities(rawSrc).trim();
    if (/^https?:\/\//i.test(src) && !/\/_\/stat\?/i.test(src)) {
      return src;
    }
  }
  return '';
}

function loadExistingArticles() {
  if (!fs.existsSync(outputPath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
    if (!Array.isArray(raw.articles)) return [];
    return raw.articles
      .filter((a) => a && a.title && a.url)
      .map((a) => {
        const fallbackCat = classifyEssay(a.title, a.summary);
        return {
          title: a.title,
          url: cleanArticleUrl(a.url),
          publishedAt: a.publishedAt || null,
          summary: a.summary || '',
          pillar: a.pillar || fallbackCat.pillar,
          subtopic: a.subtopic || fallbackCat.subtopic,
          ...(a.image ? { image: a.image } : {}),
          ...(a.readTime ? { readTime: a.readTime } : {}),
        };
      });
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
      const firstParagraph = content.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '';
      const title = normalizeText(extractRssTag(item, 'title'));
      const summary = normalizeText(firstParagraph || content);
      const image = extractFirstImage(content);
      const readTime = estimateReadTime(content);
      const { pillar, subtopic } = classifyEssay(title, summary);

      return {
        title,
        url: cleanArticleUrl(extractRssTag(item, 'link')),
        publishedAt: parsePublishedDate(decodeXmlEntities(extractRssTag(item, 'pubDate'))),
        summary,
        pillar,
        subtopic,
        ...(image ? { image } : {}),
        ...(readTime ? { readTime } : {}),
      };
    })
    .filter((article) => article.title && article.url)
    .filter((article) => {
      const publishedAt = article.publishedAt ? new Date(article.publishedAt) : null;
      return !publishedAt || publishedAt >= earliestAllowedDate;
    });
}

function getArticleKey(rawUrl) {
  const cleaned = cleanArticleUrl(rawUrl);
  const idMatch = cleaned.match(/-([a-f0-9]{10,12})(?:\/|$)/i);
  return idMatch ? idMatch[1].toLowerCase() : cleaned;
}

try {
  const existing = loadExistingArticles();
  const latest = await fetchLatestArticles();

  const merged = new Map();
  for (const article of existing) {
    merged.set(getArticleKey(article.url), article);
  }
  for (const article of latest) {
    const key = getArticleKey(article.url);
    const prev = merged.get(key) || {};
    merged.set(key, {
      ...prev,
      ...article,
      // Prefer publication URL from RSS, preserve curated pillar/subtopic/image/readTime
      pillar: prev.pillar || article.pillar,
      subtopic: prev.subtopic || article.subtopic,
      ...((prev.image || article.image) ? { image: prev.image || article.image } : {}),
      ...((prev.readTime || article.readTime) ? { readTime: prev.readTime || article.readTime } : {}),
    });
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
