import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/lib/CreatomateInteractiveEditor.ts'),
      name: 'CreatomateInteractiveEditor',
      formats: ['umd', 'es'],
      fileName: (format) => {
        if (format === 'umd') {
          return 'creatomate-interactive-editor.umd.cjs';
        }
        return 'creatomate-interactive-editor.js';
      },
    },
    rollupOptions: {
      // Externals para não incluir React no bundle (assumindo que Bubble pode fornecer)
      // Se quiser incluir React, remova esta seção
      external: [], // Incluir tudo no bundle para uso standalone
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
        // Expor globalmente no window
        name: 'CreatomateInteractiveEditor',
      },
    },
    // Gerar sourcemaps para debug
    sourcemap: true,
    // Output para dist/
    outDir: 'dist',
    // Limpar dist antes de build
    emptyOutDir: true,
  },
  // Server de desenvolvimento
  server: {
    port: 3000,
    open: '/demo.html',
  },
  // Resolver @ para src/
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
