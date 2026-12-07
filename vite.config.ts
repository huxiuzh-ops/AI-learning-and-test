import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => ({
  // GitHub Pages 子路径部署：huxiuzh-ops.github.io/AI-learning-and-test/
  base: command === 'build' ? '/AI-learning-and-test/' : '/',
  plugins: [react(), tailwindcss()],
}));
