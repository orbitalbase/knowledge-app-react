import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');

    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        // Inject LOG_LEVEL for runtime access
        'import.meta.env.VITE_LOG_LEVEL': JSON.stringify(env.LOG_LEVEL || 'info'),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
          '@/lib': path.resolve(__dirname, './src/lib'),
          '@/components': path.resolve(__dirname, './src/components'),
          '@/hooks': path.resolve(__dirname, './src/hooks'),
          '@/pages': path.resolve(__dirname, './src/pages'),
          '@/types': path.resolve(__dirname, './src/types'),
          '@/context': path.resolve(__dirname, './src/context'),
          '@/providers': path.resolve(__dirname, './src/providers'),
        }
      },
      // Optimize pino for bundling (it's a CommonJS module)
      optimizeDeps: {
        include: ['pino'],
      },
    };
});
