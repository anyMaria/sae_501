import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relatif : l'app marche sur GitHub Pages (sous-dossier /sae_501/) comme en local
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true },
})
