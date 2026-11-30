import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build:preview` -> satu file HTML mandiri (untuk testing cepat tanpa server)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwind(), ...(mode === 'preview' ? [viteSingleFile()] : [])],
}));
