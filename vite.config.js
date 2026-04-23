import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: ['.cpolar.top', 'localhost'],
    proxy: {
      '/coa': {
        target: 'http://localhost:8082',
        changeOrigin: true
      }
    }
  }
})
