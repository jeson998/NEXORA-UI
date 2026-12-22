import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: resolve(__dirname, 'playground'),
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      'nexora-ui': resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: resolve(__dirname, 'dist-docs'),
    emptyOutDir: true,
    sourcemap: false,
  },
});
