import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' => los assets son relativos y funciona en cualquier ruta de GitHub Pages (usuario.github.io/<repo>/)
export default defineConfig({
  plugins: [react()],
  base: './',
})
