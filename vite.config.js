import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: '/',
  server: {
    host: '0.0.0.0',
    port: 5000,
    open: false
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
