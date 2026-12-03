import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: { input: { accueil: 'index.html', teleprompteur: 'teleprompteur.html' } },
    cssCodeSplit: false,
    modulePreload: false,
  },
});
