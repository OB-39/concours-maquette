import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => ({
  base: mode === 'concours' ? './' : '/',
  plugins: [
    react(),
    tailwindcss(),
    ...(mode === 'concours'
      ? [
          {
            name: 'enp-concours-only-entry',
            transformIndexHtml: {
              order: 'pre' as const,
              handler(html: string) {
                return html.replace('/src/main.tsx', '/src/main-concours.tsx');
              },
            },
          },
        ]
      : []),
  ],
  build: mode === 'concours' ? { outDir: 'dist-concours', emptyOutDir: true } : undefined,
}));
