import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        // Keep the framework and the translations in their own files so browsers can cache them separately
        codeSplitting: {
          groups: [
            { name: 'framework', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'text', test: /src[\\/](i18n[\\/](en|si|ta)|data[\\/](seed|options))\.ts$/ },
          ],
        },
      },
    },
  },
})
