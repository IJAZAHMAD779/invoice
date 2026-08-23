import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    // The lazily-loaded PDF engine (jsPDF + html2canvas-pro) intentionally
    // ships as one on-demand chunk above the default advisory limit.
    chunkSizeWarningLimit: 700,
  },
})
