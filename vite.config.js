import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 5173,
    strictPort: true, // fail loudly if 5173 is taken — never silently switch ports (CORS would break)
    proxy: {
      '/api': { target: 'https://testy-checker.onrender.com', changeOrigin: true },
    },
  },
});
