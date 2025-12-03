import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  root: 'frontend',
  base: '/',
  
  server: {
    port: 3000,
    open: true,
    cors: true,
    hmr: {
      overlay: true,
    },
  },

  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'frontend/index.html'),
        admin: path.resolve(__dirname, 'frontend/admin.html'),
      },
    },
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'frontend'),
      '@js': path.resolve(__dirname, 'frontend/js'),
      '@css': path.resolve(__dirname, 'frontend/css'),
      '@assets': path.resolve(__dirname, 'frontend/assets'),
    },
  },

  optimizeDeps: {
    include: [],
  },

  // Enable detailed error overlay
  clearScreen: false,
  
  // Log level for better debugging
  logLevel: 'info',
});
