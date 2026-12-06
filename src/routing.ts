export type Route =
  | 'home'
  | 'about'
  | 'faq'
  | 'blog'
  | 'work-with-me'
  | 'clips'
  | 'newsletter'
  | 'episode'
  | 'not-found';

export interface ParsedRoute {
  route: Route;
  episodeSlug?: string;
}

export type StaticRoute = Exclude<Route, 'episode' | 'not-found'>;

export const STATIC_ROUTES: StaticRoute[] = [
  'home',
  'about',
  'clips',
  'newsletter',
  'faq',
  'blog',
  'work-with-me',
];

/** Episode pages live at /podcast/<slug>/, the same addresses the old WordPress site used. */
export const EPISODE_PREFIX = 'podcast';

export function parseRoute(pathname: string): ParsedRoute {
  const path = decodeURIComponent(pathname).replace(/^\/+|\/+$/g, '');

  if (!path) return { route: 'home' };

  const [first, second] = path.split('/');
  if (first === EPISODE_PREFIX) {
    return second ? { route: 'episode', episodeSlug: second } : { route: 'home' };
  }

  if ((STATIC_ROUTES as string[]).includes(first) && first !== 'home' && !second) {
    return { route: first as StaticRoute };
  }

  return { route: 'not-found' };
}

export function routeHref(route: StaticRoute): string {
  return route === 'home' ? '/' : `/${route}/`;
}

export function episodeHref(slug: string): string {
  return `/${EPISODE_PREFIX}/${encodeURIComponent(slug)}/`;
}

export function pathFor(parsed: ParsedRoute): string {
  if (parsed.route === 'episode' && parsed.episodeSlug) return episodeHref(parsed.episodeSlug);
  if (parsed.route === 'not-found') return '/404/';
  return routeHref(parsed.route as StaticRoute);
}

/**
 * Old links used "#about" or "#episode/<slug>". Returns the new address for one of those,
 * or null for an in-page anchor such as "#episodes".
 */
export function legacyHashToPath(hash: string): string | null {
  const value = decodeURIComponent(hash.replace(/^#\/?/, ''));
  if (!value) return null;
  if (value === 'home') return '/';
  if (value.startsWith('episode/')) {
    const slug = value.slice('episode/'.length);
    return slug ? episodeHref(slug) : null;
  }
  if ((STATIC_ROUTES as string[]).includes(value)) return routeHref(value as StaticRoute);
  return null;
}
