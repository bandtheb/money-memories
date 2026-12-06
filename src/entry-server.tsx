import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { allSitePaths, getPageMeta, SITE_URL } from './seo';
import { parseRoute } from './routing';

export { allSitePaths, SITE_URL };

export function render(url: string) {
  const html = renderToString(
    <StrictMode>
      <App url={url} />
    </StrictMode>,
  );
  return { html, meta: getPageMeta(parseRoute(url)) };
}
