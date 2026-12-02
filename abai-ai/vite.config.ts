import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// VITE_STATIC=1 — серверсіз, бір HTML файлға жиналатын нұсқа (барлық JS/CSS/сурет ішінде)
const STATIC = Boolean(process.env.VITE_STATIC);

export default defineConfig({
  base: STATIC ? './' : '/',
  plugins: STATIC ? [react(), viteSingleFile()] : [react()],
  assetsInlineLimit: STATIC ? 100_000_000 : 4096,
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:8787', changeOrigin: true },
    },
  },
  build: {
    chunkSizeWarningLimit: 4000,
    assetsInlineLimit: STATIC ? 100_000_000 : 4096,
    rollupOptions: STATIC
      ? {}
      : {
          output: {
            manualChunks: {
              three: ['three', '@react-three/fiber', '@react-three/drei'],
              vendor: ['react', 'react-dom', 'react-router-dom', 'framer-motion'],
            },
          },
        },
  },
});
