import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// A version tag that changes on every publish.
declare const process: { env: Record<string, string | undefined> };
const BUILD_ID = (process.env.GITHUB_SHA || Date.now().toString(36)).slice(0, 10);

// Adds ?v=<build> to the page's own script and style links. A fresh page always fetches
// the newest files, and an older saved page still finds them, because the file names
// themselves never change.
function versionAssets(): Plugin {
  return {
    name: 'version-assets',
    transformIndexHtml(html) {
      return html.replace(/(\.\/assets\/[^"?]+\.(?:js|css))"/g, `$1?v=${BUILD_ID}"`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), versionAssets()],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
});
