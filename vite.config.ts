import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    open: true,
  },
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    include: ['@okta/okta-auth-js', '@okta/okta-signin-widget'],
  },
})
