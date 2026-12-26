import { type APIRequestContext, expect, type Locator, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

// Les quatre pages légales, avec les textes que publie l'API : aucun texte légal n'est recopié ici

// Numéro et date attendus de chaque document
const VERSIONS: Record<string, [string, string]> = {
  'mentions-legales': ['0.1', '2026-12-24'],
  cgu: ['0.1', '2026-12-24'],
  confidentialite: ['0.2', '2026-12-25'],
  'protection-des-mineurs': ['0.2', '2026-12-25'],
};
const DOCUMENTS = Object.keys(VERSIONS);
const LANGUES = [
  { langue: 'fr', prefixe: '' },
  { langue: 'en', prefixe: '/en' },
];
const TRADUCTION = 'English translation for information only. The French version prevails.';

// Ce que la comparaison lit de la réponse : le conteneur e2e ne voit pas src/
type Segment = { texte: string };
type Bloc = { type: 'paragraphe'; texte: Segment[] } | { type: 'liste'; elements: Segment[][] };
type Version = {
  numero: string;
  mis_a_jour_le: string;
  provisoire: boolean;
  langue: string;
  introduction: string;
  articles: { cle: string; titre: string; corps: Bloc[] }[];
};

async function lireVersion(request: APIRequestContext, document: string, langue: string): Promise<Version> {
  const reponse = await request.get(`/api/v1/legal/${document}?langue=${langue}`);
  expect(reponse.status()).toBe(200);
  return reponse.json();
}

const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const gabarit = (page: Page, classe: string) => page.locator(`.c-legal-layout__${classe}`);
const petit = (page: Page) => page.viewportSize()!.width < 1024;
/** Les entrées du sommaire affichées à cette largeur. */
const entrees = (page: Page) => gabarit(page, 'entree').filter({ visible: true });
const bouton = (page: Page) => page.locator('.c-legal-layout__imprimer');

/** Le titre est à l'écran et rien ne le recouvre. */
async function atteint(titre: Locator): Promise<void> {
  await expect(titre).toBeInViewport();
  await expect
    .poll(() =>
      titre.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return element.contains(document.elementFromPoint(x + width / 2, y + height / 2));
      }),
    )
    .toBe(true);
}

for (const document of DOCUMENTS) {
  for (const { langue, prefixe } of LANGUES) {
    const adresse = `${prefixe}/${document}`;

    test.describe(adresse, () => {
      test('affiche le texte de l’API, mot pour mot et dans l’ordre', async ({ page, request }) => {
        const version = await lireVersion(request, document, langue);
        await page.goto(adresse);

        const attendus = [
          version.introduction,
          ...version.articles.flatMap((article) => [
            article.titre,
            ...article.corps.flatMap((bloc) =>
              (bloc.type === 'liste' ? bloc.elements : [bloc.texte]).map((segments) =>
                segments.map(({ texte }) => texte).join(''),
              ),
            ),
          ]),
        ];
        const texte = (await page.locator('main').textContent())!;
        let position = 0;
        for (const attendu of attendus) {
          const trouve = texte.indexOf(attendu, position);
          expect(trouve, attendu).toBeGreaterThanOrEqual(0);
          position = trouve + attendu.length;
        }

        const [numero, date] = VERSIONS[document];
        expect([version.numero, version.mis_a_jour_le]).toEqual([numero, date]);
        expect(version.provisoire).toBe(true);
        await expect(gabarit(page, 'numero-version')).toHaveText(`version ${numero}`);
        await expect(gabarit(page, 'maj').locator('time')).toHaveAttribute('datetime', version.mis_a_jour_le);
        await expect(gabarit(page, 'maj').locator('time')).toBeVisible();
        await expect(gabarit(page, 'provisoire')).toBeVisible();

        // L'anglais est bien servi, sans repli sur le français
        expect(version.langue).toBe(langue);
        await expect(page.locator('.c-lang-notice')).toHaveCount(0);
        await expect(page.getByText(TRADUCTION)).toHaveCount(langue === 'en' ? 1 : 0);
      });

      test('ses liens internes répondent 200, dans sa langue', async ({ page, request }) => {
        await page.goto(adresse);
        const liens = await page
          .locator('main a[href^="/"]')
          .evaluateAll((ancres) => ancres.map((a) => a.getAttribute('href')!));
        // Au moins le sélecteur
        expect(liens.length).toBeGreaterThanOrEqual(DOCUMENTS.length);
        if (langue === 'en') expect(liens.filter((lien) => !/^\/en(?=$|[/?#])/.test(lien))).toEqual([]);

        const echecs: string[] = [];
        for (const lien of new Set(liens)) {
          const statut = (await request.get(lien, { maxRedirects: 0 })).status();
          if (statut !== 200) echecs.push(`${lien} : ${statut}`);
        }
        expect(echecs).toEqual([]);
      });

      test('porte son titre, son adresse canonique et ses hreflang', async ({ page }) => {
        await page.goto(adresse);

        await expect(page).toHaveTitle(/\S/);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${adresse}$`));
        for (const [hreflang, cible] of [
          ['fr', `/${document}`],
          ['en', `/en/${document}`],
          ['x-default', `/${document}`],
        ]) {
          await expect(page.locator(`link[rel="alternate"][hreflang="${hreflang}"]`)).toHaveAttribute(
            'href',
            new RegExp(`(?<!/en)${cible}$`),
          );
        }
        await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
      });

      test('conforme : accessible, sans débordement, cibles de 44 px', async ({ page }, info) => {
        const reponse = await page.goto(adresse);

        expect(reponse?.status()).toBe(200);
        await expect(page.locator('html')).toHaveAttribute('lang', langue);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(bouton(page)).toBeVisible();
        await page.evaluate(() => window.document.fonts.ready);
        await verifierAccessibilite(page);
        expect(await debordement(page)).toBe(0);
        await page.screenshot({
          path: `resultats/captures/legal-${document}-${langue}-${info.project.name}.png`,
          fullPage: true,
          style: 'nextjs-portal { display: none }',
        });

        if (petit(page)) await gabarit(page, 'resume').click();
        expect(
          await zonesTropPetites([
            ...(await page.locator('main .c-category-filter__lien').all()),
            ...(await entrees(page).all()),
            ...(petit(page) ? [gabarit(page, 'resume')] : []),
            bouton(page),
            gabarit(page, 'contact').locator('a'),
          ]),
        ).toEqual([]);
        // La zone agrandie n'écarte pas les lignes : la boîte du lien garde la hauteur du texte
        expect((await gabarit(page, 'contact').locator('a').boundingBox())!.height).toBeLessThan(30);
      });

      test('à l’impression : le document seul, avec son adresse', async ({ page }, info) => {
        test.skip(!['375', '1440'].includes(info.project.name), 'deux largeurs suffisent');
        await page.goto(adresse);
        await expect(bouton(page)).toBeVisible();
        await page.emulateMedia({ media: 'print' });

        for (const classe of ['sigle', 'titre', 'maj', 'provisoire', 'adresse']) {
          await expect(gabarit(page, classe), classe).toBeVisible();
        }
        await expect(gabarit(page, 'adresse')).toHaveText(new RegExp(`^https?://[^/]+${adresse}$`));
        for (const selecteur of [
          '.c-site-header',
          '.c-site-footer',
          '.c-breadcrumb',
          '.c-category-filter',
          '.c-legal-layout__sommaire',
          '.c-legal-layout__actions',
          '.c-legal-layout__contact',
        ]) {
          await expect(page.locator(selecteur), selecteur).toBeHidden();
        }
        await page.screenshot({
          path: `resultats/captures/legal-${document}-${langue}-print-${info.project.name}.png`,
          fullPage: true,
          style: 'nextjs-portal { display: none }',
        });
        if (info.project.name === '375') {
          await page.pdf({ path: `resultats/captures/legal-${document}-${langue}.pdf`, format: 'A4' });
        }
      });
    });
  }
}

for (const [mode, javaScriptEnabled] of [
  ['avec JavaScript', true],
  ['sans JavaScript', false],
] as const) {
  test.describe(mode, () => {
    test.use({ javaScriptEnabled });

    for (const { prefixe } of LANGUES) {
      const adresse = `${prefixe}/confidentialite`;

      test(`une adresse avec ancre arrive sur l’article (${adresse})`, async ({ page }) => {
        await page.goto(`${adresse}#vos-droits`);

        await atteint(page.locator('#vos-droits h2'));
      });

      test(`le sommaire s’emploie au clavier (${adresse})`, async ({ page }) => {
        await page.goto(adresse);
        if (javaScriptEnabled) await attendreHydratation(entrees(page).or(gabarit(page, 'resume')).first());
        if (petit(page)) {
          await gabarit(page, 'resume').focus();
          await page.keyboard.press('Enter');
          await page.keyboard.press('Tab');
        } else {
          await entrees(page).first().focus();
        }
        await page.keyboard.press('Tab');
        await expect(entrees(page).nth(1)).toBeFocused();
        const cible = (await entrees(page).nth(1).getAttribute('href'))!;
        await page.keyboard.press('Enter');

        await expect(page).toHaveURL(new RegExp(`${cible}$`));
        await atteint(page.locator(`${cible} h2`));
      });
    }
  });
}

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const document of DOCUMENTS) {
    test(`/${document} : lisible, sans bouton d’impression`, async ({ page, request }) => {
      const version = await lireVersion(request, document, 'fr');
      await page.goto(`/${document}`);

      await expect(page.locator('h1')).toBeVisible();
      await expect(gabarit(page, 'introduction')).toHaveText(version.introduction);
      await expect(gabarit(page, 'titre-article')).toHaveCount(version.articles.length);
      await expect(bouton(page)).toHaveCount(0);
    });
  }
});
