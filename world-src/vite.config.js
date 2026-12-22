import { defineConfig } from 'vite';

// Served from https://romankdk.github.io/world/
export default defineConfig({
  base: '/world/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2019',
  },
});
