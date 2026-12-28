import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Four pages: the keyboard site at /, the lens site at /lens, the dusk site at /door and the code site at /code.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 1200, rollupOptions: { input: { main: 'index.html', lens: 'lens/index.html', door: 'door/index.html', code: 'code/index.html' } } },
});
