import { expect, type Page, test } from '@playwright/test';

// Rien ici sur l'API : la page des mentions légales s'en passe

const TEXTES = [
  { nom: 'lettres', texte: 'ɖƉɔƆɛƐ', titre: ['Noto Sans'], corps: ['Noto Sans'] },
  // Tons du fon : l'accent est un caractère à part, posé sur la lettre
  { nom: 'tons', texte: 'ɔ́ɔ̀ɔ̌ɔ̂ɛ́ɛ̀ɛ̌ɛ̂', titre: ['Noto Sans'], corps: ['Noto Sans'] },
  // Le repli ne prend que les lettres qui manquent aux deux polices du site
  { nom: 'phrase', texte: 'Équipe Ɖɔ̀kpɔ́ Sɛ́mɛ̀', titre: ['Noto Sans', 'Rajdhani'], corps: ['Geist', 'Noto Sans'] },
];

/** Fichiers de polices demandés par la page, dans l'ordre. */
function policesDemandees(page: Page): string[] {
  const demandees: string[] = [];
  page.on('request', (requete) => {
    const { pathname } = new URL(requete.url());
    if (pathname.startsWith('/fonts/')) demandees.push(pathname);
  });
  return demandees;
}

/** Polices réellement employées par le navigateur pour dessiner l'élément. */
async function policesEmployees(page: Page, selecteur: string) {
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const { root } = await session.send('DOM.getDocument');
  const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: selecteur });
  const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
  return fonts.map(({ familyName, isCustomFont }) => (isCustomFont ? familyName : `${familyName} (système)`)).sort();
}

test.describe('lettres béninoises', () => {
  // Sans hydratation, le texte écrit par le test reste en place
  test.use({ javaScriptEnabled: false });

  for (const { nom, texte, titre, corps } of TEXTES) {
    test(`${nom} : dessinées par la police livrée, en texte et en titre`, async ({ page }, info) => {
      const demandees = policesDemandees(page);
      await page.goto('/mentions-legales');
      await page.evaluate((contenu) => {
        const h1 = document.querySelector('main h1')!;
        h1.textContent = contenu;
        const paragraphe = document.createElement('p');
        paragraphe.id = 'texte-fon';
        paragraphe.textContent = contenu;
        h1.after(paragraphe);
      }, texte);
      await expect.poll(() => demandees).toContain('/fonts/NotoSans-ext.woff2');
      await page.evaluate(() => document.fonts.ready.then(() => undefined));

      expect(await policesEmployees(page, 'main h1')).toEqual(titre);
      expect(await policesEmployees(page, '#texte-fon')).toEqual(corps);
      // Rajdhani « ext » n'a pas ces lettres : la demander serait du poids perdu
      expect(demandees.filter((fichier) => /Rajdhani.*-ext/.test(fichier))).toEqual([]);
      await page.screenshot({ path: `resultats/captures/polices-${nom}-${info.project.name}.png` });
    });
  }
});

test('une page sans ces lettres ne charge pas le repli', async ({ page }) => {
  const demandees = policesDemandees(page);
  await page.goto('/mentions-legales', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  expect(demandees).toContain('/fonts/Geist-Regular.woff2');
  expect(demandees).not.toContain('/fonts/NotoSans-ext.woff2');
});
