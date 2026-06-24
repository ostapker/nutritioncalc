/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// In production the app is served from the GitHub Pages repo path
// (https://ostapker.github.io/nutritioncalc/); in dev it serves from root.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/nutritioncalc/' : '/',
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}));
