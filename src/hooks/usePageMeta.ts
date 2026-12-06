import { useEffect } from 'react';
import { getPageMeta, SITE_URL } from '../seo';
import type { ParsedRoute } from '../routing';

const JSON_LD_ID = 'page-json-ld';

function setMeta(name: string, content: string, property = false) {
  const attr = property ? 'property' : 'name';
  let element = document.querySelector(`meta[${attr}="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, name);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function setCanonical(href: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/** Keeps the page title and search tags in step when moving between pages in the app. */
export function usePageMeta(parsed: ParsedRoute) {
  useEffect(() => {
    const meta = getPageMeta(parsed);
    const url = `${SITE_URL}${meta.path}`;
    document.title = meta.title;
    setMeta('description', meta.description);
    setMeta('robots', meta.noindex ? 'noindex, follow' : 'index, follow');
    setMeta('og:title', meta.title, true);
    setMeta('og:description', meta.description, true);
    setMeta('og:url', url, true);
    setMeta('og:type', meta.type, true);
    setMeta('og:image', `${SITE_URL}${meta.image}`, true);
    setMeta('twitter:title', meta.title);
    setMeta('twitter:description', meta.description);
    setMeta('twitter:image', `${SITE_URL}${meta.image}`);
    setCanonical(url);

    document.getElementById(JSON_LD_ID)?.remove();
    if (meta.jsonLd.length) {
      const script = document.createElement('script');
      script.id = JSON_LD_ID;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(meta.jsonLd.length === 1 ? meta.jsonLd[0] : meta.jsonLd);
      document.head.appendChild(script);
    }
  }, [parsed.route, parsed.episodeSlug]);
}
