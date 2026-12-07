import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

const projectDir = fileURLToPath(new URL('.', import.meta.url));

// https://vite.dev/config/
export default defineConfig({
  // App source (including index.html) lives in src/ to keep the project root tidy.
  root: resolve(projectDir, 'src'),
  publicDir: resolve(projectDir, 'public'),
  plugins: [svelte({ configFile: resolve(projectDir, 'svelte.config.js') })],
  build: {
    outDir: resolve(projectDir, 'dist'),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
