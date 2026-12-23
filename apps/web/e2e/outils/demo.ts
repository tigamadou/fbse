import { expect, type Page, type TestInfo } from '@playwright/test';
import { verifierAccessibilite } from './accessibilite';

/** Contrôle une page de démonstration en FR et en EN : 200, langue, accessibilité, débordement, capture. */
export async function verifierPageDemo(page: Page, info: TestInfo, adresse: string, capture: string): Promise<void> {
  for (const { prefixe, langue } of [
    { prefixe: '', langue: 'fr' },
    { prefixe: '/en', langue: 'en' },
  ]) {
    const reponse = await page.goto(`${prefixe}${adresse}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await verifierAccessibilite(page);
    const debordement = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(debordement).toBe(0);
    await page.screenshot({
      path: `resultats/captures/${capture}-${langue}-${info.project.name}.png`,
      fullPage: true,
    });
  }
}

/** Contrôle la démonstration d'un composant. */
export async function verifierDemo(page: Page, info: TestInfo, composant: string): Promise<void> {
  await verifierPageDemo(page, info, `/demo/composants/${composant}`, composant);
}
