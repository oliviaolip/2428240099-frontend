import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Frontend di 5173, backend di 3000 -> beda origin. Proxy membuat browser
// memanggil origin yang sama, Vite yang meneruskan ke backend.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
