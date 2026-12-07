import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'sochi-shared-analytics',
      apply: 'build',
      // Both published pages read the same runtime setting in docs/.
      transformIndexHtml: () => [{
        tag: 'script',
        attrs: { src: './analytics-config.js' },
        injectTo: 'head',
      }],
    },
  ],
  base: './',
  build: {
    outDir: '../docs',
    emptyOutDir: false,
    rollupOptions: {
      input: './viewer.html',
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    hmr: {
      clientPort: 8080
    },
    proxy: {
      '/api': {
        target: 'http://backend:5000',
        changeOrigin: true,
      }
    }
  }
})
