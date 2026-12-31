// Traversées entre les lieux, les communautés, les associations et le reste du site, avec les données de
// « make e2e-fixtures ». Le détail de chaque page est dans son fichier. Les redirections « /k/… » sont lues, jamais suivies.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';

type Communaute = { slug: string; nom: string; liens: { service: string }[] };
type Association = { slug: string; nom: string };

const lire = async <T>(request: APIRequestContext, chemin: string): Promise<T> =>
  (await request.get(`/api/v1/${chemin}`)).json();

const GROUPE =
  /^https:\/\/(www\.)?(chat\.whatsapp\.com|discord\.gg|discord\.com|t\.me|facebook\.com|tiktok\.com|instagram\.com|whatsapp\.com)\//;

const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const { prefixe, langue, tout, rejoindre, signaler, itineraire, declarer, retour } of [
  {
    prefixe: '',
    langue: 'fr',
    tout: /^Voir tout ?, Communautés$/,
    rejoindre: /Rejoindre/,
    signaler: 'Signaler un lien',
    itineraire: 'Itinéraire',
    declarer: 'Déclarer un tournoi',
    retour: 'Toutes les associations',
  },
  {
    prefixe: '/en',
    langue: 'en',
    tout: /^See all ?, Communities$/,
    rejoindre: /Join/,
    signaler: 'Report a link',
    itineraire: 'Directions',
    declarer: 'Register a tournament',
    retour: 'All associations',
  },
]) {
  const accueil = prefixe || '/';

  test.describe(`sans JavaScript (${accueil})`, () => {
    test.use({ javaScriptEnabled: false });

    test('de l’accueil à la communauté, puis à son groupe par le lien court', async ({ page, request }) => {
      await page.goto(accueil);
      // La première carte de l'accueil dont la communauté a un lien de groupe
      const cartes = page.locator('.p-accueil__communautes a.c-community-card__lien');
      let adresse = '';
      for (const href of await cartes.evaluateAll((tous) => tous.map((a) => a.getAttribute('href')!))) {
        const slug = href.split('/').pop()!;
        if ((await lire<Communaute>(request, `communautes/${slug}?langue=${langue}`)).liens.length > 0) {
          adresse = href;
          break;
        }
      }
      expect(adresse).not.toBe('');
      await page.locator(`.p-accueil__communautes a[href="${adresse}"]`).click();
      await expect(page).toHaveURL(adresse);

      const bouton = page.locator('.c-join-links__lien').first();
      await expect(bouton).toContainText(rejoindre);
      const href = (await bouton.getAttribute('href'))!;
      expect(href).toMatch(/^\/k\/[^/]+\/[a-z]{2}$/);
      const redirection = await request.get(href, { maxRedirects: 0 });
      expect(redirection.status()).toBe(302);
      expect(redirection.headers()['cache-control']).toContain('no-store');
      const groupe = redirection.headers()['location']!;
      expect(groupe).toMatch(GROUPE);
      // L'adresse du groupe n'est nulle part dans la page, charge RSC comprise : ni entière, ni son code
      const html = await page.content();
      expect(html).not.toContain(groupe);
      expect(html).not.toContain(new URL(groupe).pathname.split('/').pop()!);
    });

    test('l’affiche d’un groupe montre son adresse courte, et ses fichiers sont servis', async ({ page, request }) => {
      await page.goto(`${prefixe}/qr/k/tkc/wa`);

      await expect(page.locator('.p-qr__lien')).toHaveText(/^[^/]+(\/[^/]+)?\/k\/tkc\/wa$/);
      for (const format of ['svg', 'png']) {
        expect((await request.get(`/qr/k/tkc/wa.${format}`)).status(), format).toBe(200);
      }
    });

    test('du jeu à l’annuaire filtré, à la fiche, puis au lieu habituel', async ({ page, request }) => {
      await page.goto(`${prefixe}/jeux/tekken-8`);
      await page.getByRole('link', { name: tout }).click();
      await expect(page).toHaveURL(`${prefixe}/communautes?jeu=tekken-8`);
      await expect(page.locator('.c-filter-chips')).toContainText('Tekken 8');

      await page.locator(`.c-community-directory__lien[href="${prefixe}/communautes/tekken-cotonou"]`).click();
      await expect(page).toHaveURL(`${prefixe}/communautes/tekken-cotonou`);
      expect((await request.get(page.url(), { maxRedirects: 0 })).status()).toBe(200);

      await page.locator(`.c-community-header a[href="${prefixe}/lieux/cyber-akpakpa"]`).click();
      await expect(page).toHaveURL(`${prefixe}/lieux/cyber-akpakpa`);
      await expect(page.locator('h1')).toHaveText('Cyber Akpakpa');
      expect((await request.get(page.url(), { maxRedirects: 0 })).status()).toBe(200);
    });

    test('du pied à un lieu, puis à son itinéraire et au tournoi à déclarer', async ({ page }) => {
      await page.goto(accueil);
      await page.getByRole('contentinfo').locator(`a[href="${prefixe}/lieux"]`).click();
      await expect(page).toHaveURL(`${prefixe}/lieux`);
      await page.locator(`.c-venue-directory__lien[href="${prefixe}/lieux/cyber-akpakpa"]`).click();
      await expect(page).toHaveURL(`${prefixe}/lieux/cyber-akpakpa`);

      // Lu, jamais suivi
      const carte = page.getByRole('link', { name: itineraire });
      expect((await carte.getAttribute('href'))!).toMatch(/^https:\/\/www\.google\.com\/maps\//);

      await page.getByRole('link', { name: declarer }).click();
      await expect(page).toHaveURL(`${prefixe}/contact?objet=tournoi`);
      await expect(page.locator('#champ-objet')).toHaveValue('tournoi');
    });

    test('d’une team à son club, puis de retour par les teams du club', async ({ page }) => {
      await page.goto(`${prefixe}/teams/cotonou-titans`);
      await page.locator('.c-team-header__club').click();
      await expect(page).toHaveURL(`${prefixe}/associations/cotonou-esports-club`);

      await page.locator(`.c-club-teams a[href="${prefixe}/teams/cotonou-titans"]`).click();
      await expect(page).toHaveURL(`${prefixe}/teams/cotonou-titans`);
      await expect(page.locator('h1')).toHaveText('Cotonou Titans');
    });

    test('de l’accueil aux associations ; sans team, aucun bloc « Teams du club »', async ({ page, request }) => {
      await page.goto(accueil);
      const logo = page.locator('.p-accueil__associations a.c-logo-row__case').first();
      const fiche = (await logo.getAttribute('href'))!;
      await logo.click();
      await expect(page).toHaveURL(fiche);
      await expect(page.locator('h1')).toBeVisible();

      await page.goto(accueil);
      await page.getByRole('link', { name: retour }).click();
      await expect(page).toHaveURL(`${prefixe}/associations`);

      const { associations } = await lire<{ associations: Association[] }>(request, 'associations');
      let sansTeam = '';
      for (const { slug } of associations) {
        if ((await lire<{ teams: unknown[] }>(request, `associations/${slug}`)).teams.length === 0) {
          sansTeam = slug;
          break;
        }
      }
      expect(sansTeam).not.toBe('');
      await page.goto(`${prefixe}/associations/${sansTeam}`);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('.c-club-teams')).toHaveCount(0);
    });

    test('signaler un lien préremplit le contact avec la page', async ({ page }) => {
      await page.goto(`${prefixe}/communautes/tekken-cotonou`);
      await page.getByRole('link', { name: signaler }).click();

      await expect(page).toHaveURL(`${prefixe}/contact?objet=signalement&page=%2Fcommunautes%2Ftekken-cotonou`);
      await expect(page.locator('#champ-objet')).toHaveValue('signalement');
      await expect(page.locator('#champ-page_concernee')).toHaveValue('/communautes/tekken-cotonou');
    });

    test('un élément non publié : absent de son annuaire, et sa fiche répond 404', async ({ page, request }) => {
      for (const { annuaire, carte, nom, slug } of [
        { annuaire: 'lieux', carte: '.c-venue-directory__carte', nom: 'Salle fermée', slug: 'salle-fermee-demo' },
        {
          annuaire: 'communautes',
          carte: '.c-community-directory__carte',
          nom: 'Communauté fermée',
          slug: 'communaute-fermee-demo',
        },
        {
          annuaire: 'associations',
          carte: '.c-association-directory__carte',
          nom: 'Association dissoute',
          slug: 'association-dissoute-demo',
        },
      ]) {
        const reponse = await page.goto(`${prefixe}/${annuaire}?q=${encodeURIComponent(nom)}`);

        expect(reponse?.status(), annuaire).toBe(200);
        await expect(page.getByRole('searchbox'), annuaire).toHaveValue(nom);
        await expect(page.locator(carte), annuaire).toHaveCount(0);
        expect((await request.get(`${prefixe}/${annuaire}/${slug}`, { maxRedirects: 0 })).status(), slug).toBe(404);
      }
    });

    test('la confidentialité publiée parle des lieux', async ({ page, request }) => {
      // Le numéro exact est celui de legal.spec.ts : ici, la version servie, au moins celle qui parle des lieux (0.4)
      const { numero } = await lire<{ numero: string }>(request, `legal/confidentialite?langue=${langue}`);
      const [majeur, mineur] = numero.split('.').map(Number);
      expect(majeur > 0 || mineur >= 4, numero).toBe(true);

      await page.goto(`${prefixe}/confidentialite`);

      await expect(page.locator('.c-legal-layout__numero-version')).toHaveText(`version ${numero}`);
      await expect(page.locator('main')).toContainText(
        langue === 'fr' ? "pour les lieux de l'annuaire" : 'for venues in the directory',
      );
    });
  });

  // Aux cinq largeurs du projet
  for (const chemin of [
    '/lieux',
    '/lieux/cyber-akpakpa',
    '/communautes',
    '/communautes/tekken-cotonou',
    '/associations',
    '/associations/cotonou-esports-club',
  ]) {
    test(`${prefixe}${chemin} : accessible et sans débordement`, async ({ page }) => {
      const reponse = await page.goto(`${prefixe}${chemin}`);

      expect(reponse?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await verifierAccessibilite(page);
      expect(await debordement(page)).toBe(0);
    });
  }
}
