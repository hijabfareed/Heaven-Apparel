// Vite config: the only thing we need is the React plugin,
// which lets Vite understand JSX and enables fast refresh while you edit.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
