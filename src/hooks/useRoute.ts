import { useEffect, useState } from 'react';
import { legacyHashToPath, parseRoute, type ParsedRoute } from '../routing';

/**
 * Path-based routing. Internal links are normal <a href="/about/"> links (so search
 * engines can follow them); clicks on them are handled here without a full page reload.
 */
export function useRoute(initialPath?: string) {
  const [parsed, setParsed] = useState<ParsedRoute>(() =>
    parseRoute(initialPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/')),
  );

  useEffect(() => {
    // Send old "#about" / "#episode/..." links to their new addresses.
    const legacy = legacyHashToPath(window.location.hash);
    if (legacy) {
      window.history.replaceState(null, '', legacy);
      setParsed(parseRoute(legacy));
    }

    const onPop = () => setParsed(parseRoute(window.location.pathname));

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.('a');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const href = anchor.getAttribute('href') || '';
      if (!href.startsWith('/') || href.startsWith('//')) return;
      if (/^\/(assets|images|clips|logos)\//.test(href)) return;

      const url = new URL(href, window.location.origin);
      event.preventDefault();
      if (url.pathname !== window.location.pathname) {
        window.history.pushState(null, '', url.pathname + url.hash);
        setParsed(parseRoute(url.pathname));
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return parsed;
}
