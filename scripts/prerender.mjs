/**
 * Writes a finished HTML file for every page of the site (home, about, every episode...),
 * so search engines and link previews see real content, titles and descriptions without
 * running any JavaScript. Also writes sitemap.xml, robots.txt and 404.html.
 *
 * Runs after `vite build` and the server build (see "build" in package.json).
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const server = await import(pathToFileURL(join(root, 'dist-ssr', 'assets', 'app.js')).href);
const { render, allSitePaths, SITE_URL } = server;

const template = readFileSync(join(dist, 'index.html'), 'utf8');

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function setTag(html, pattern, replacement) {
  return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', `    ${replacement}\n  </head>`);
}

function pageHtml(url) {
  const { html, meta } = render(url);
  const full = `${SITE_URL}${meta.path}`;
  const image = `${SITE_URL}${meta.image}`;
  let out = template;

  out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`);
  out = setTag(out, /<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(meta.description)}" />`);
  out = setTag(out, /<meta name="robots"[^>]*\/>/, `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}" />`);
  out = setTag(out, /<meta property="og:type"[^>]*\/>/, `<meta property="og:type" content="${meta.type}" />`);
  out = setTag(out, /<meta property="og:title"[^>]*\/>/, `<meta property="og:title" content="${esc(meta.title)}" />`);
  out = setTag(out, /<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${esc(meta.description)}" />`);
  out = setTag(out, /<meta property="og:url"[^>]*\/>/, `<meta property="og:url" content="${esc(full)}" />`);
  out = setTag(out, /<meta property="og:image"[^>]*\/>/, `<meta property="og:image" content="${esc(image)}" />`);
  out = setTag(out, /<meta name="twitter:title"[^>]*\/>/, `<meta name="twitter:title" content="${esc(meta.title)}" />`);
  out = setTag(out, /<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${esc(meta.description)}" />`);
  out = setTag(out, /<meta name="twitter:image"[^>]*\/>/, `<meta name="twitter:image" content="${esc(image)}" />`);
  out = setTag(out, /<link rel="canonical"[^>]*\/>/, `<link rel="canonical" href="${esc(full)}" />`);
  out = out.replace(/<meta\s+name="keywords"[\s\S]*?\/>\s*/, '');

  if (meta.jsonLd.length) {
    const data = JSON.stringify(meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd).replace(/</g, '\\u003c');
    out = out.replace('</head>', `    <script type="application/ld+json" id="page-json-ld">${data}</script>\n  </head>`);
  }

  return out.replace('<div id="root"></div>', `<div id="root">${html}</div>`);
}

function write(path, html) {
  const file = join(dist, path.replace(/^\//, ''), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const paths = allSitePaths();
for (const { path } of paths) write(path, pageHtml(path));

// The old WordPress episode archive lived at /podcast/; send it to the episode list.
write('/podcast/', pageHtml('/').replace('</head>', '    <meta http-equiv="refresh" content="0; url=/#episodes" />\n  </head>'));

// Other old WordPress addresses that Google still visits. GitHub Pages can't send real 301s,
// so each one gets a tiny page with an instant refresh, which Google treats as a permanent move.
// /cart/ and /sample-page/ are left out on purpose: nothing replaced them, so 404 is right.
const REDIRECTS = {
  '/home/': '/',
  '/podcast-season/season-01/': '/#episodes',
  '/2021/02/': '/#episodes',
  '/2026/01/': '/#episodes',
  '/category/student-loans/': '/blog/',
  '/category/retirement/': '/blog/',
  '/an-introduction-to-common-banks-in-north-america/': '/blog/',
  '/como-invertir-tu-401k/': '/blog/',
  '/podcast/from-nigeria-to-wall-street-a-journey-of-resilience-and-financial-freedom-archive-episode/feed/':
    '/podcast/from-nigeria-to-wall-street-a-journey-of-resilience-and-financial-freedom-archive-episode/',
};

const livePaths = new Set(paths.map(({ path }) => path));
for (const [from, to] of Object.entries(REDIRECTS)) {
  const target = to.split('#')[0];
  if (livePaths.has(from)) throw new Error(`Redirect ${from} would overwrite a real page.`);
  if (!livePaths.has(target)) throw new Error(`Redirect ${from} points to a missing page: ${to}`);
  write(
    from,
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Page moved | Money Memories</title>
    <meta http-equiv="refresh" content="0; url=${esc(to)}" />
    <link rel="canonical" href="${esc(SITE_URL + target)}" />
  </head>
  <body><p>This page has moved. <a href="${esc(to)}">Continue to Money Memories</a>.</p></body>
</html>
`,
  );
}

// GitHub Pages serves this for any address that doesn't exist.
writeFileSync(join(dist, '404.html'), pageHtml('/404/'));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(({ path, lastmod }) => `  <url><loc>${SITE_URL}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

rmSync(join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`Prerendered ${paths.length} pages, plus 404.html, sitemap.xml and robots.txt.`);
