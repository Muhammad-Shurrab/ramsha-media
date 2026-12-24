import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

/** Link previews need a full image address, so the site's own URL is written into the page at build time. */
const siteUrl = (mode: string) => ({
  name: 'site-url',
  transformIndexHtml: (html: string) => html.replaceAll('%SITE_URL%', (loadEnv(mode, process.cwd()).VITE_SITE_URL ?? '').replace(/\/+$/, '')),
});

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), siteUrl(mode)],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, strictPort: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
  test: { include: ['tests/**/*.test.ts'], exclude: ['tests/rules.test.ts', 'node_modules/**'] },
}));
