import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: ['.trycloudflare.com'], // ama allowedHosts: true
    port: 5171,
    host: true, // Crucial: allows custom domains like admin.maamulx.test to resolve
    strictPort: true
  }
})