import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: '/',
  server: {
    host: '0.0.0.0',
    port: 5000,
    open: false,
    allowedHosts: ['c9d040a8-fad9-4cca-90e9-18f47f744d5b-00-1p75crxab5nh1.kirk.replit.dev']
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'terser',
    rollupOptions: {
      output: {
        manualChunks: {
          game: ['./src/game/Game.js', './src/game/Player.js', './src/game/Enemy.js'],
          managers: ['./src/managers/GameStateManager.js', './src/managers/CurrencyManager.js'],
          ui: ['./src/ui/UI.js', './src/ui/Shop.js']
        }
      }
    }
  },
  optimizeDeps: {
    include: []
  },
  esbuild: {
    target: 'es2018'
  }
});
