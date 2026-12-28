import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Three pages: the house of doors at /, and the earlier keyboard and lens sites.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200, rollupOptions: { input: { main: 'index.html', keyboard: 'keyboard/index.html', lens: 'lens/index.html' } } },
});
