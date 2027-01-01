import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The code site is the home page, and stays at /code for links already shared. /work lists the live products. /studio is the blue studio with the talking character. Earlier sites: /keyboard, /lens and /door.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200, rollupOptions: { input: { main: 'index.html', keyboard: 'keyboard/index.html', lens: 'lens/index.html', door: 'door/index.html', code: 'code/index.html', work: 'work/index.html', studio: 'studio/index.html' } } },
});
