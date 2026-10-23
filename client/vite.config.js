// ---------------------------------------------------------------------------
// vite.config.js
// Dev server config. The proxy forwards /api/* to the Express server, so the
// browser sees one origin and we avoid CORS problems during development.
// ---------------------------------------------------------------------------
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } },
  },
});
