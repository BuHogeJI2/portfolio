import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: '../../public',
  css: { postcss: { plugins: [] } },
  server: { host: true, port: 5180 },
  build: { outDir: 'dist', emptyOutDir: true },
});
