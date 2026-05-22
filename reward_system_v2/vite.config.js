import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['assets/tbc-rewards.png', 'assets/tbc-goods.png'],
      manifest: {
        name: 'The Boudin Company Rewards',
        short_name: 'TBC Rewards',
        description: 'Earn points and rewards at The Boudin Company!',
        theme_color: '#d71920',
        background_color: '#111111',
        display: 'standalone',
        icons: [
          {
            src: 'assets/tbc-rewards.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'assets/tbc-rewards.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
