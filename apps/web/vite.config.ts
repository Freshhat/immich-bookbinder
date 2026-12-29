/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // The app's own JSX runtime translates the interface (src/i18n).
  plugins: [react({ jsxImportSource: '@bookbinder/i18n' })],
  resolve: { alias: { '@bookbinder/i18n': fileURLToPath(new URL('./src/i18n/jsx', import.meta.url)) } },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3080', changeOrigin: false },
      // Public viewer data (book.json, PNGs, pdf, unlock); the SPA route itself stays with Vite.
      '^/s/[^/]+/.+': { target: 'http://localhost:3080', changeOrigin: false },
    },
  },
  build: { outDir: 'dist', sourcemap: false },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
});
