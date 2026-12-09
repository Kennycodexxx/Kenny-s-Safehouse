import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
  build: {
    outDir: 'dist-sdk',
    emptyOutDir: true,
    lib: {
      entry: path.resolve(__dirname, 'src/sdk/index.ts'),
      name: 'DotAscensionSDK',
      formats: ['es', 'cjs'],
      fileName: (format) =>
        format === 'es' ? 'dot-ascension-sdk.js' : 'dot-ascension-sdk.cjs',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react-dom/client', 'three'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react-dom/client': 'ReactDOMClient',
          three: 'THREE',
        },
      },
    },
  },
});
