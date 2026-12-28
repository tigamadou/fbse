import { defineConfig } from '@playwright/test';

// Largeurs de référence du projet : chaque test s'exécute à chacune d'elles
const LARGEURS = { 375: 812, 768: 1024, 1024: 768, 1440: 900, 1920: 1080 };

export default defineConfig({
  testDir: 'tests',
  // Compile chaque route du serveur de développement avant le premier test
  globalSetup: './outils/prechauffage.ts',
  outputDir: 'resultats/traces',
  forbidOnly: true,
  // Jamais de nouvelle tentative : un test instable se corrige
  retries: 0,
  // Un site qui ne répond plus arrête la part vite, avec ses journaux, au lieu d’atteindre la limite du job
  maxFailures: 10,
  workers: 2,
  reporter: [['list']],
  use: {
    baseURL: process.env.BASE_URL ?? 'http://proxy',
    locale: 'fr-FR',
    timezoneId: 'Africa/Porto-Novo',
    trace: 'retain-on-failure',
  },
  projects: Object.entries(LARGEURS).map(([largeur, hauteur]) => ({
    name: largeur,
    use: { browserName: 'chromium', viewport: { width: Number(largeur), height: hauteur } },
  })),
});
