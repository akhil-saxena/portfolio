import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

const repo = fileURLToPath(new URL('../', import.meta.url));

export default defineConfig({
  site: 'https://photos.akhilsaxena.com',
  publicDir: './public',
  integrations: [
    react(),
    sitemap(),
  ],
  server: { port: 4410 },
  devToolbar: { enabled: false },
  vite: {
    resolve: { alias: { '@site': `${repo}src`, '@data': `${repo}data` } },
    server: { fs: { allow: [repo] } },
  },
});
