import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  cacheDir: '/tmp/dor-vite-cache2',
  server: {
    host: true,
    port: 3000,
  },
  build: {
    chunkSizeWarningLimit: 600,
    outDir: 'build',
    emptyOutDir: false,
  },
});
