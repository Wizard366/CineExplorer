import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // Essential for Electron production builds
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  }
});
