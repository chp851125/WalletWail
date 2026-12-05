import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/WalletWail/',
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks: (id: string) =>
          /node_modules[\/](react|react-dom|scheduler)[\/]/.test(id) ? 'vendor' : undefined,
      },
    },
  },
})
