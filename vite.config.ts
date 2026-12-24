import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/december-for-two/',
  plugins: [react()],
  build: {
    target: ['es2022', 'safari16', 'ios16'],
    cssTarget: 'safari16',
    assetsInlineLimit: 1600,
  },
})
