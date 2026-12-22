import { defineConfig } from 'vite';

// Served from https://romankdk.github.io/world/
export default defineConfig({
  base: '/world/',
  publicDir: 'static', // files in static/ are served at /world/<name> (e.g. /world/drone.glb)
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2019',
  },
});
