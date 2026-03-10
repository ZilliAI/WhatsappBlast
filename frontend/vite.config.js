// ARQUIVO: /whatsapp-blast/frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const HOST = '192.168.100.22';

export default defineConfig({
  plugins: [react()],
  server: {
    host: HOST,
    port: 5173,
    proxy: {
      '/api': {
        target: `http://${HOST}:3001`,
        changeOrigin: true,
      },
    },
  },
});
