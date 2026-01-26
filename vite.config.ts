import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // Force all packages to use the project's React dependencies
      "react": path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
      "react-is": path.resolve(__dirname, "./node_modules/react-is"),
    },
  },
  server: {
    host: true,
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'recharts', 'react-is'],
  },
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    }
  }
})
