import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { demoApi } from './demo-api';

export default defineConfig({
  plugins: [react(), demoApi()],
  server: {
    port: 5173,
    open: false,
  },
});
