import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite ayarları: React desteği + Tailwind CSS eklentisi
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
