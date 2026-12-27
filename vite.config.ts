import { defineConfig } from 'vite';
import { linkPreview } from './src/presentation/web/link-preview.ts';

const server = `127.0.0.1:${process.env.PORT ?? 4200}`;

export default defineConfig({
  root: 'src/presentation/web',
  plugins: [linkPreview()],
  build: {
    outDir: '../../../dist',
    emptyOutDir: true,
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
  server: {
    proxy: {
      '/ws': { target: `ws://${server}`, ws: true },
      '/invite.svg': `http://${server}`,
    },
  },
});
