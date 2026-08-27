import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'
import path from 'node:path'
import fs from 'node:fs'

// Custom plugin to ensure preload is written as pure raw CommonJS (no ESM import/export wrapper)
function rawPreloadPlugin(): Plugin {
  return {
    name: 'raw-preload-plugin',
    closeBundle() {
      const srcPath = path.resolve(__dirname, 'preload/index.cjs')
      const destDir = path.resolve(__dirname, 'dist-electron/preload')
      const destPath = path.resolve(destDir, 'index.cjs')
      if (fs.existsSync(srcPath)) {
        if (!fs.existsSync(destDir)) {
          fs.mkdirSync(destDir, { recursive: true })
        }
        fs.copyFileSync(srcPath, destPath)
        console.log('[Vite] Synced pure CommonJS preload to dist-electron/preload/index.cjs')
      }
    }
  }
}

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: 'main/index.ts',
        vite: {
          build: {
            outDir: 'dist-electron/main',
            rollupOptions: {
              external: ['electron']
            }
          }
        }
      }
    ]),
    renderer(),
    rawPreloadPlugin()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'renderer')
    }
  }
})
