import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // FIX: This solves the "Uncaught ReferenceError: process is not defined" 
  // caused by some libraries (like Recharts/Framer Motion) expecting Node globals.
  define: {
    'process.env': {}
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  }
})