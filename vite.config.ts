import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.pixi/**', '**/scratch/**', '**/tmp/**'] },
  },
  preview: { host: '127.0.0.1', port: 4173 },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          const name = id.replaceAll('\\', '/')
          if (!name.includes('/node_modules/')) return
          if (name.includes('/three/build/three.module')) return 'webgl'
          if (name.includes('/three/build/three.core')) return 'three-core'
          if (name.includes('/three/')) return 'three-controls'
          if (name.includes('/meshoptimizer/')) return 'meshopt'
          if (name.includes('/react-dom/') || name.includes('/react/') || name.includes('/scheduler/'))
            return 'react'
        },
      },
    },
  },
})
