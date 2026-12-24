import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';
import { zonesTropPetites } from '../../outils/zone-tactile';

const ADRESSE = '/demo/composants/c-contact-form';
const SECOURS = 'contact@fbse.bj';
const SAISIE = {
  media: 'La Nation',
  nom: 'Afi Zinsou',
  courriel: 'afi@example.org',
  message: 'Nous préparons un article sur la fédération.',
};

/** Ouvre un cas ; avec JavaScript, attend que React ait repris le formulaire avant la première saisie. */
async function ouvrir(page: Page, cas: string, hydrate: boolean): Promise<void> {
  await page.goto(`${ADRESSE}?cas=${cas}`);
  if (hydrate) await attendreHydratation(page.locator('form'));
}

async function saisir(page: Page): Promise<void> {
  await page.locator('#champ-objet').selectOption('presse');
  for (const [champ, valeur] of Object.entries(SAISIE)) await page.locator(`#champ-${champ}`).fill(valeur);
  await page.locator('#champ-accord').check();
}

async function saisieIntacte(page: Page): Promise<void> {
  await expect(page.locator('#champ-objet')).toHaveValue('presse');
  for (const [champ, valeur] of Object.entries(SAISIE)) {
    await expect(page.locator(`#champ-${champ}`)).toHaveValue(valeur);
  }
  await expect(page.locator('#champ-accord')).toBeChecked();
}

const envoyer = (page: Page) => page.getByRole('button', { name: 'Envoyer le message' }).click();
// La panne ne sait pas si le message est parti ; la limite, elle, sait qu'il ne l'est pas
const panne = (page: Page) => page.getByRole('group', { name: 'Envoi non confirmé' });
const limite = (page: Page) => page.getByRole('group', { name: 'Message non envoyé' });

for (const [mode, javaScriptEnabled] of [
  ['avec JavaScript', true],
  ['sans JavaScript', false],
] as const) {
  test.describe(mode, () => {
    test.use({ javaScriptEnabled });

    test('panne : saisie conservée champ par champ, focus sur le message, lien de secours', async ({ page }) => {
      await ouvrir(page, 'panne', javaScriptEnabled);
      await saisir(page);

      await envoyer(page);

      await expect(panne(page)).toBeFocused();
      await expect(panne(page).getByRole('link', { name: SECOURS })).toHaveAttribute('href', `mailto:${SECOURS}`);
      await saisieIntacte(page);
      await expect(page.getByText('Message envoyé')).toHaveCount(0);
    });

    test('panne puis second envoi : le message se réaffiche, la saisie reste', async ({ page }) => {
      await ouvrir(page, 'panne', javaScriptEnabled);
      await saisir(page);
      await envoyer(page);
      await expect(panne(page)).toBeFocused();
      if (javaScriptEnabled) await page.locator('#champ-nom').focus();
      else await attendreBouton(page);

      await envoyer(page);

      await expect(panne(page)).toBeFocused();
      await saisieIntacte(page);
    });

    test('limite : message clair et saisie conservée', async ({ page }) => {
      await ouvrir(page, 'limite', javaScriptEnabled);
      await saisir(page);

      await envoyer(page);

      await expect(limite(page)).toBeFocused();
      await expect(limite(page)).toContainText('Trop de messages envoyés. Votre saisie est conservée');
      await expect(page.getByRole('link', { name: SECOURS })).toHaveCount(0);
      await saisieIntacte(page);
    });

    test('succès : référence affichée et focus', async ({ page }) => {
      await ouvrir(page, 'succes', javaScriptEnabled);
      await saisir(page);

      await envoyer(page);

      const succes = page.getByRole('group', { name: 'Message envoyé' });
      await expect(succes).toBeFocused();
      await expect(succes).toContainText('FBSE-2612-DEMO00');
      await expect(succes).toContainText(SAISIE.courriel);
      await expect(page.locator('form')).toHaveCount(0);
    });
  });
}

/** Sans JavaScript, le second envoi part d'une page rechargée : le bouton y est prêt dès son affichage. */
async function attendreBouton(page: Page): Promise<void> {
  await expect(page.getByRole('button', { name: 'Envoyer le message' })).toBeVisible();
}

test('les zones tactiles atteignent 44 px', async ({ page }) => {
  await ouvrir(page, 'panne', true);
  await page.locator('#champ-objet').selectOption('signalement');
  await saisir(page);
  await page.locator('#champ-objet').selectOption('signalement');
  const numero = page.getByRole('link', { name: '138' });

  expect(await zonesTropPetites([numero, page.getByRole('button', { name: 'Envoyer le message' })])).toEqual([]);
});

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-contact-form');
});

test('l’état de panne est accessible et ne déborde pas', async ({ page }, info) => {
  await ouvrir(page, 'panne', true);
  await saisir(page);
  await envoyer(page);
  await expect(panne(page)).toBeFocused();

  await verifierAccessibilite(page);
  const debordement = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(debordement).toBe(0);
  await page.screenshot({
    path: `resultats/captures/c-contact-form-panne-${info.project.name}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });
});
