import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // NOTA: framer-motion/motion NO se aísla en su propio chunk a propósito.
        // React es CJS y, al cruzar el límite de un chunk manual, rolldown lo
        // DUPLICA dentro del chunk de motion, y ese chunk termina entrando en la
        // ruta crítica (se precargaba en index.html). Dejándolo sin manualChunk,
        // rolldown lo empaqueta en los chunks asíncronos de cada página y deja
        // motion FUERA de la carga inicial. Verificado: dist/index.html ya no
        // precarga motion y solo hay una copia de React.
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          const p = id.split('\\').join('/')
          if (p.includes('supabase')) return 'supabase'
          if (p.includes('lucide-react') || p.includes('sonner') || p.includes('/clsx/') || p.includes('tailwind-merge')) {
            return 'ui'
          }
          if (p.includes('/react/') || p.includes('/react-dom/') || p.includes('/scheduler/') || p.includes('react-router') || p.includes('react-is')) {
            return 'react'
          }
        }
      }
    },
    cssMinify: true,
    minify: 'esbuild',
    chunkSizeWarningLimit: 1200,
    reportCompressedSize: false,
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
  },
})
