import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        products: resolve(__dirname, 'products.html'),
        product: resolve(__dirname, 'product.html'),
        verify: resolve(__dirname, 'verify.html'),
        wholesale: resolve(__dirname, 'wholesale.html')
      }
    }
  }
});
