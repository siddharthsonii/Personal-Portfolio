import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Three pages: the keyboard site at /, the lens site at /lens and the dusk site at /door.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200, rollupOptions: { input: { main: 'index.html', lens: 'lens/index.html', door: 'door/index.html' } } },
});
