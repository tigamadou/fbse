import { expect, test } from '@playwright/test';

const FICHES = [
  { code: 'zzzz', statut: 404, fr: 'Page introuvable', en: 'Page not found' },
  { code: 'retire', statut: 410, fr: "Ce contenu n'existe plus", en: 'This content no longer exists' },
  { code: 'panne', statut: 503, fr: 'Page momentanément indisponible', en: 'Page temporarily unavailable' },
];

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const { code, statut, fr, en } of FICHES) {
    const francais = `/demo/fiche/${code}?a=1`;
    const anglais = `/en${francais}`;

    test(`${code} répond ${statut} avec son contenu rendu par le serveur`, async ({ page }) => {
      for (const { adresse, langue, titre } of [
        { adresse: francais, langue: 'fr', titre: fr },
        { adresse: anglais, langue: 'en', titre: en },
      ]) {
        const reponse = await page.goto(adresse);

        expect(reponse?.status()).toBe(statut);
        await expect(page.locator('html')).toHaveAttribute('lang', langue);
        await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
        await expect(page.getByRole('banner')).toBeVisible();
        await expect(page.getByRole('contentinfo')).toBeVisible();
        const { pathname, search } = new URL(page.url());
        expect(pathname + search).toBe(adresse);
      }
    });

    test(`FR / EN d’une fiche ${statut} gardent l’adresse demandée`, async ({ page }) => {
      for (const adresse of [francais, anglais]) {
        await page.goto(adresse);

        const pied = page.getByRole('contentinfo');
        await expect(pied.getByRole('link', { name: 'EN – English' })).toHaveAttribute('href', anglais);
        await expect(pied.getByRole('link', { name: 'FR – Français' })).toHaveAttribute('href', francais);
      }
    });
  }
});
