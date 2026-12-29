import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite dev server on a fixed port, so the API's CORS policy (appsettings.json) matches it.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
});
