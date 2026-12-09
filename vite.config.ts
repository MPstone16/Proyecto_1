import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // RN-AUT-06: el frontend llama al backend Express (server/) en /api.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
