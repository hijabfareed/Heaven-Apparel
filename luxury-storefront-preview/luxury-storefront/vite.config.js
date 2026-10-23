// vite.config.js
// PURPOSE: tells Vite (our dev server + bundler) how to build the app.
// - The React plugin turns JSX into normal JavaScript and enables fast refresh.
// - The SCSS options keep the terminal quiet: Bootstrap's own SCSS files still use
//   older Sass syntax, which would otherwise print hundreds of harmless warnings.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Split big libraries into their own files. Browsers can download them in
        // parallel and keep them cached when only our own code changes.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          swiper: ['swiper'],
          bootstrap: ['react-bootstrap'],
        },
      },
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
        quietDeps: true, // hide warnings that come from node_modules (Bootstrap)
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
      },
    },
  },
})
