import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Two pages: the keyboard site at / and the lens site at /lens.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200, rollupOptions: { input: { main: 'index.html', lens: 'lens/index.html' } } },
});
