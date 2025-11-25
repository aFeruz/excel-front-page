import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/catalog': {
        target: 'http://localhost:8008',
        changeOrigin: true,
      },
      '/api/files': {
        target: 'http://localhost:8005',
        changeOrigin: true,
      },
    },
  },
})
