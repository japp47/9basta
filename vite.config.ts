/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { pageMeta } from './build/pageMeta.ts';

export default defineConfig({
  plugins: [react(), tailwindcss(), pageMeta()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Source maps stay private: upload them to the error tracker, never ship them publicly.
    // three.js is only imported by the lazy BagScene chunk, so automatic splitting keeps it off pages without 3D.
    sourcemap: false,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
    // Longer than the wait for one page to load (see setup.ts), so a slow page fails with a useful message.
    testTimeout: 15_000,
  },
});
