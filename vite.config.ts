import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { siteFiles } from './site-files';

export default defineConfig({
  // GitHub Pages serves the site under /namma-gramam-foundation/; the Oracle server build sets BASE_PATH=/.
  base: process.env.BASE_PATH || '/namma-gramam-foundation/',
  plugins: [react(), tailwindcss(), siteFiles()],
  build: {
    rollupOptions: {
      output: {
        // Keep large third-party libraries in their own long-cacheable chunks.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
});
