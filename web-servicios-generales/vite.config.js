import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backend = process.env.BACKEND_URL || 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Codespaces reenvía el puerto con un dominio *.app.github.dev
    allowedHosts: ['.app.github.dev', '.github.dev', 'localhost'],
    proxy: { '/api': backend, '/health': backend },
  },
  test: { environment: 'jsdom', globals: true },
});
