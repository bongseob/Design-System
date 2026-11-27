import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// DailyMaker Design System React 패키지 빌드 및 로컬 데모 설정
export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // 상위 루트의 tokens.css 및 components.css 단일 진실 공급원 참조 허용
      allow: ['../..'],
    },
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'DailyMakerDesignSystem',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'style.css' || assetInfo.names?.includes('style.css')) {
            return 'style.css';
          }
          return assetInfo.name ?? 'asset.[ext]';
        },
      },
    },
    cssCodeSplit: false,
  },
});
