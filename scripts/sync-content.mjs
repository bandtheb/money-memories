/**
 * Pulls Money Memories episodes from the podcast RSS feed and writes src/data/content.json.
 *
 * Runs before every build (see .github/workflows/deploy.yml), and the workflow also runs
 * once a day, so new episodes show up on the site without anyone touching the code.
 *
 * Safety rules:
 * - If the feed can't be fetched or parsed, the existing content.json is left as is,
 *   so a feed outage never wipes the episode list.
 * - Episodes already on the site keep their slug (their page address), matched by title.
 * - Older episodes that are no longer in the feed are kept.
 * - Blog posts are carried over unchanged (the old WordPress source is gone).
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '../src/data/content.json');
const FEED_URLS = process.env.FEED_URL ? [process.env.FEED_URL] : [
  'https://feeds.lpm.org/moneymemoriespodcast',
  'https://www.lpm.org/podcast/money-memories/rss.xml',
];
const NEWSLETTER_FEED_URL =
  process.env.NEWSLETTER_FEED_URL || 'https://rss.beehiiv.com/feeds/R4QfWKnY7u.xml';
const DEFAULT_IMAGE =
  'https://moneymemoriespodcast.com/images/money-memories-logo.png';

const SITE = {
  name: 'Money Memories',
  tagline: 'The podcast designed to make money conversations less taboo.',
  nprUrl: 'https://www.npr.org/podcasts/947650726/money-memories',
  rssUrl: 'https://feeds.lpm.org/moneymemoriespodcast',
  podcastArchiveUrl: 'https://www.npr.org/podcasts/947650726/money-memories',
  blogUrl: 'https://bearandthebull.beehiiv.com/',
  downloads: '40,000',
};

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“',
  ndash: '–', mdash: '—', hellip: '…',
};

function decode(text = '') {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeTitle(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function slugify(title) {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/g, '');
}

function readTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`));
  return m ? m[1].trim() : '';
}

function readAttr(block, tag, attr) {
  const m = block.match(new RegExp(`<${tag}\\b[^>]*\\b${attr}="([^"]+)"`));
  return m ? m[1].replace(/&amp;/g, '&') : '';
}

function cleanEnclosureUrl(url) {
  const m = url.match(/redirect\.mp3\/(.+)$/);
  return m ? `https://${m[1]}` : url;
}

function formatDuration(raw) {
  if (!raw) return '';
  if (/^\d+$/.test(raw)) {
    const s = Number(raw);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return [h, m, sec].map((n) => String(n).padStart(2, '0')).join(':');
  }
  const parts = raw.split(':').map((p) => p.padStart(2, '0'));
  while (parts.length < 3) parts.unshift('00');
  return parts.join(':');
}

function isoDate(pubDate) {
  const d = new Date(pubDate);
  if (Number.isNaN(d.getTime())) return '';
  // Calendar date in US Eastern time, where the show is published.
  return d.toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
}

async function fetchFeed() {
  for (const url of FEED_URLS) {
    try {
      const res = await fetch(url, {
        headers: {
          // A non-browser agent gets the raw RSS rather than a styled web page.
          'User-Agent': 'MoneyMemoriesSiteSync/1.0 (+https://moneymemoriespodcast.com)',
          Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.5',
        },
      });
      if (!res.ok) {
        console.warn(`Feed ${url} returned ${res.status}`);
        continue;
      }
      const xml = await res.text();
      const items = xml.match(/<item\b[\s\S]*?<\/item>/g) ?? [];
      if (items.length) {
        console.log(`Feed ${url}: ${items.length} items`);
        return { xml, items };
      }
      console.warn(`Feed ${url} had no episodes`);
    } catch (err) {
      console.warn(`Feed ${url} failed: ${err.message}`);
    }
  }
  return null;
}

function loadExisting() {
  if (!existsSync(OUT)) return null;
  try {
    return JSON.parse(readFileSync(OUT, 'utf8'));
  } catch {
    return null;
  }
}

async function fetchNewsletterIssues() {
  try {
    const res = await fetch(NEWSLETTER_FEED_URL, {
      headers: { 'User-Agent': 'MoneyMemoriesSiteSync/1.0 (+https://moneymemoriespodcast.com)' },
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const xml = await res.text();
    const issues = (xml.match(/<item\b[\s\S]*?<\/item>/g) ?? [])
      .map((block) => ({
        title: decode(readTag(block, 'title')),
        link: decode(readTag(block, 'link')),
        date: isoDate(decode(readTag(block, 'pubDate'))),
        excerpt: decode(readTag(block, 'description')),
        image: readAttr(block, 'enclosure', 'url'),
      }))
      .filter((issue) => issue.title && issue.link);
    console.log(`Newsletter feed: ${issues.length} issues`);
    return issues.length ? issues : null;
  } catch (err) {
    console.warn(`Newsletter feed failed: ${err.message}`);
    return null;
  }
}

const existing = loadExisting();
const newsletterIssues = (await fetchNewsletterIssues()) ?? existing?.newsletterIssues ?? [];
const feed = await fetchFeed();

if (!feed) {
  if (existing) {
    console.warn('Could not read the podcast feed. Keeping the current episode list.');
    if (newsletterIssues.length) {
      writeFileSync(OUT, JSON.stringify({ ...existing, newsletterIssues }, null, 2));
    }
    process.exit(0);
  }
  console.error('Could not read the podcast feed and there is no saved episode list.');
  process.exit(1);
}

const channelImage =
  readAttr(feed.xml.split(/<item\b/)[0], 'itunes:image', 'href') || DEFAULT_IMAGE;

const existingByTitle = new Map(
  (existing?.episodes ?? []).map((ep) => [normalizeTitle(ep.title), ep]),
);

const usedSlugs = new Set();
const usedPriors = new Set();
const fromFeed = [];

for (const block of feed.items) {
  const title = decode(readTag(block, 'title'));
  const enclosure = readAttr(block, 'enclosure', 'url');
  if (!title) continue;

  // A rerun can share its title with the original; only the first match reuses the saved entry.
  let prior = existingByTitle.get(normalizeTitle(title));
  if (prior && usedPriors.has(prior)) prior = undefined;
  if (prior) usedPriors.add(prior);
  let slug = prior?.slug || slugify(title) || `episode-${fromFeed.length + 1}`;
  while (usedSlugs.has(slug)) slug = `${slug}-2`;
  usedSlugs.add(slug);

  const description =
    decode(readTag(block, 'itunes:summary')) ||
    decode(readTag(block, 'description')) ||
    decode(readTag(block, 'content:encoded'));

  fromFeed.push({
    id: prior?.id ?? 0,
    title,
    slug,
    link: decode(readTag(block, 'link')) || prior?.link || SITE.nprUrl,
    date: isoDate(decode(readTag(block, 'pubDate'))) || prior?.date || '',
    excerpt: description.length > 400 ? `${description.slice(0, 400).trim()}…` : description,
    description,
    duration: formatDuration(decode(readTag(block, 'itunes:duration'))) || prior?.duration || '',
    audioFile: enclosure ? cleanEnclosureUrl(enclosure) : prior?.audioFile || '',
    image: readAttr(block, 'itunes:image', 'href') || prior?.image || channelImage,
  });
}

// Keep older episodes the feed no longer lists.
const olderOnly = (existing?.episodes ?? []).filter(
  (ep) => !usedPriors.has(ep) && !usedSlugs.has(ep.slug),
);

const episodes = [...fromFeed, ...olderOnly].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

// Give new episodes a unique numeric id without touching existing ones.
let nextId = Math.max(0, ...episodes.map((ep) => ep.id || 0)) + 1;
for (const ep of episodes) {
  if (!ep.id) ep.id = nextId++;
}

const content = {
  syncedAt: new Date().toISOString(),
  site: SITE,
  featuredEpisode: episodes[0],
  recentEpisodes: episodes.slice(1, 5),
  episodes,
  blogPosts: existing?.blogPosts ?? [],
  newsletterIssues,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(content, null, 2));

const added = episodes.length - (existing?.episodes?.length ?? 0);
const ids = new Set(episodes.map((ep) => ep.id));
const slugs = new Set(episodes.map((ep) => ep.slug));
if (ids.size !== episodes.length || slugs.size !== episodes.length) {
  console.error('Duplicate episode ids or slugs; refusing to write.');
  process.exit(1);
}
console.log(
  `Synced ${episodes.length} episodes (${added} new, latest: ${episodes[0]?.date} "${episodes[0]?.title}") ${newsletterIssues.length} newsletter issues, and kept ${content.blogPosts.length} blog posts.`,
);
