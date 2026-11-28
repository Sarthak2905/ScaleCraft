import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // Split big libraries into their own files. They change rarely, so browsers keep them
    // cached across deploys while only the small app chunk is re-downloaded.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) return 'react'
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion'
          if (id.includes('@tanstack')) return 'query'
          if (id.includes('react-hook-form') || id.includes('zod') || id.includes('@hookform')) return 'forms'
          if (id.includes('react-icons')) return 'icons'
        },
      },
    },
  },
  server: {
    port: 5173,
    // In development, any request to /api/* is forwarded to the Express server.
    // The browser thinks it's same-origin, so cookies (Phase 2) just work.
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Dev-only local image storage (when Cloudinary isn't configured)
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
