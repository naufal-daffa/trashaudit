import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // Mengaktifkan engine compiler Tailwind v4
  ],
  server: {
    host: true,      // Mengizinkan akses network eksternal (wajib untuk Docker)
    port: 3000,      // Mengunci port di 3000 agar sesuai dengan docker-compose
    watch: {
      usePolling: true // Memastikan Hot Module Replacement (HMR) jalan lancar di Windows
    }
  }
})