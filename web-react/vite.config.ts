import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.FANQIE_API_PROXY ?? 'http://127.0.0.1:8401',
        changeOrigin: true,
      },
      '/static': {
        target: process.env.FANQIE_API_PROXY ?? 'http://127.0.0.1:8401',
        changeOrigin: true,
      },
    },
  },
})
