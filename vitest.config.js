import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./tests/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/',
        'tests/',
        '**/*.test.js',
        '**/*.spec.js',
        'backend/',
        'frontend/data/',
        'frontend/assets/',
        'dist/',
        'build/',
      ],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
    include: ['frontend/**/*.test.js', 'tests/**/*.test.js'],
    exclude: ['node_modules', 'dist', 'build', 'backend'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './frontend'),
      '@modules': path.resolve(__dirname, './frontend/js/modules'),
      '@utils': path.resolve(__dirname, './frontend/js/utils'),
    },
  },
});
