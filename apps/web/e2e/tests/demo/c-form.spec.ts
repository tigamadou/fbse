import { expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../../outils/accessibilite';
import { verifierDemo } from '../../outils/demo';
import { attendreHydratation } from '../../outils/hydratation';

const ADRESSE = '/demo/composants/c-form';
const SECRET = 'motdepasse-factice';
const MESSAGE = 'Nous voulons organiser un tournoi.';

/** Le formulaire est le premier exemple : les suivants montrent les mêmes titres, sans formulaire. */
const essai = (page: Page) => page.locator('.c-demo__exemple').first();

/** Ouvre la démonstration et attend que React ait repris le formulaire, avant la première saisie. */
async function ouvrirHydratee(page: Page, adresse = ADRESSE): Promise<void> {
  await page.goto(adresse);
  await attendreHydratation(essai(page).locator('form'));
}

/** Saisie complète, sauf l'adresse e-mail (fausse) et le consentement (non coché). */
async function saisirIncomplet(page: Page): Promise<void> {
  await page.locator('#champ-sujet').selectOption('presse');
  await page.locator('#champ-nom').fill('Afi');
  await page.locator('#champ-email').fill('faux');
  await page.locator('#champ-participants').fill('16');
  await page.locator('#champ-date').fill('2027-03-14');
  await page.locator('#champ-motDePasse').fill(SECRET);
  await page.getByRole('radio', { name: 'Sur place' }).check();
  await page.locator('#champ-message').fill(MESSAGE);
  await page
    .locator('#champ-piece')
    .setInputFiles({ name: 'piece.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
  await page.locator('#champ-alertes').uncheck();
}

async function envoyer(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
}

async function corriger(page: Page): Promise<void> {
  await page.locator('#champ-email').fill('afi@example.org');
  await page.locator('#champ-motDePasse').fill(SECRET);
  await page.locator('#champ-consentement').check();
}

for (const [mode, javaScriptEnabled] of [
  ['avec JavaScript', true],
  ['sans JavaScript', false],
] as const) {
  test.describe(mode, () => {
    test.use({ javaScriptEnabled });

    test.beforeEach(async ({ page }) => {
      if (javaScriptEnabled) await ouvrirHydratee(page);
      else await page.goto(ADRESSE);
    });

    test('refus puis acceptation', async ({ page }) => {
      await saisirIncomplet(page);
      await envoyer(page);

      const resume = essai(page).getByRole('group', { name: 'Corrigez les champs suivants' });
      await expect(resume).toBeFocused();
      await expect(resume.getByRole('link')).toHaveText(['Adresse email invalide', 'Votre accord est nécessaire']);

      await resume.getByRole('link', { name: 'Adresse email invalide' }).click();
      const email = page.locator('#champ-email');
      await expect(email).toBeFocused();
      await expect(email).toHaveAccessibleDescription('Adresse email invalide');

      await expect(email).toHaveValue('faux');
      await expect(page.locator('#champ-nom')).toHaveValue('Afi');
      await expect(page.locator('#champ-sujet')).toHaveValue('presse');
      await expect(page.locator('#champ-participants')).toHaveValue('16');
      await expect(page.locator('#champ-date')).toHaveValue('2027-03-14');
      await expect(page.locator('#champ-message')).toHaveValue(MESSAGE);
      await expect(page.getByRole('radio', { name: 'Sur place' })).toBeChecked();
      await expect(page.locator('#champ-alertes')).not.toBeChecked();
      await expect(page.locator('#champ-motDePasse')).toHaveValue('');
      await expect(page.locator('#champ-piece')).toHaveValue('');
      expect(await page.content()).not.toContain(SECRET);

      await corriger(page);
      await envoyer(page);

      await expect(essai(page).getByRole('group', { name: 'Message envoyé' })).toBeFocused();
      await expect(essai(page).locator('form')).toHaveCount(0);
    });

    test('nouveau message repart d’un formulaire vide', async ({ page }) => {
      await saisirIncomplet(page);
      await corriger(page);
      await envoyer(page);

      await essai(page).getByRole('link', { name: 'Nouveau message' }).click();

      await expect(page.locator('#champ-nom')).toHaveValue('');
      await expect(page.locator('#champ-sujet')).toHaveValue('');
      await expect(page.locator('#champ-alertes')).toBeChecked();
      await expect(essai(page).getByRole('group', { name: 'Message envoyé' })).toHaveCount(0);
    });
  });
}

// Ce que seule une page hydratée sait faire : l'envoi HTML ordinaire passe aussi les tests ci-dessus
test.describe('page hydratée', () => {
  test.beforeEach(async ({ page }) => {
    await ouvrirHydratee(page);
  });

  test('le compteur de la zone de texte suit la saisie', async ({ page }) => {
    const compteur = page.locator('#champ-message-compteur');
    await expect(compteur).toHaveText('0 / 2000');

    await page.locator('#champ-message').fill(MESSAGE);

    await expect(compteur).toHaveText(`${MESSAGE.length} / 2000`);
  });

  test('le refus puis l’acceptation se font sans rechargement du document', async ({ page }) => {
    const marque = () => page.evaluate(() => (window as { marque?: boolean }).marque);
    await saisirIncomplet(page);
    await page.evaluate(() => ((window as { marque?: boolean }).marque = true));

    await envoyer(page);
    await expect(essai(page).getByRole('group', { name: 'Corrigez les champs suivants' })).toBeFocused();
    expect(await marque()).toBe(true);

    await corriger(page);
    await envoyer(page);
    await expect(essai(page).getByRole('group', { name: 'Message envoyé' })).toBeFocused();
    expect(await marque()).toBe(true);
  });
});

test('démonstration conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-form');
});

test('le résumé d’erreurs est accessible', async ({ page }, info) => {
  await ouvrirHydratee(page);
  await envoyer(page);
  await expect(essai(page).getByRole('group', { name: 'Corrigez les champs suivants' })).toBeFocused();

  await verifierAccessibilite(page);
  const debordement = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(debordement).toBe(0);
  await page.screenshot({ path: `resultats/captures/c-form-refus-${info.project.name}.png`, fullPage: true });
});

test('en anglais, le refus reste en anglais sous /en', async ({ page }) => {
  await ouvrirHydratee(page, `/en${ADRESSE}`);
  await page.getByRole('button', { name: 'Send message' }).click();

  const resume = essai(page).getByRole('group', { name: 'Please fix the following fields' });
  await expect(resume.getByRole('link', { name: 'Invalid email address' })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/en${ADRESSE}$`));
});
