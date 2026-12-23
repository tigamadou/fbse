import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': path.join(import.meta.dirname, 'src') } },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    // Un test de composant client commence par « // @vitest-environment jsdom »
    environment: 'node',
    coverage: {
      // Tout le code compte, même un fichier qu'aucun test n'importe
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/api/schema.d.ts'],
      reporter: ['lcovonly'],
      reportsDirectory: 'couverture',
    },
  },
});
