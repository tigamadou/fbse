// Annuaire des tournois, avec les données de « make e2e-fixtures » (apps/api/apps/tournois/demo.py). Elles sont datées
// du jour du chargement : tous les attendus sont lus dans l'API, aucune date n'est écrite ici.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Ligne = {
  slug: string;
  nom: string;
  statut: string;
  label: string;
  jeux: { slug: string }[];
  departement: { cle: string } | null;
};
type Annuaire = {
  total: number;
  par_page: number;
  tournois: Ligne[];
  filtres: { lieu: { nom: string } | null; communaute: { nom: string } | null };
};

const CHEMIN = '/tournois';
const ANNULE = 'open-de-ouidah';
const BROUILLON = 'open-des-collines';

const lire = async (request: APIRequestContext, requete = ''): Promise<Annuaire> =>
  (await request.get(`/api/v1/tournois${requete}`)).json();
const attendus = ({ tournois }: Annuaire) => tournois.map(({ nom }) => nom);
const noms = (page: Page) => page.locator('.c-tournament-directory__nom');
const total = (page: Page) => page.locator('.p-tournois__total');
const puces = (page: Page) => page.locator('.c-filter-chips__puce');
/** Les puces de jeux sont à deux emplacements : seul l'un est à l'écran. */
const jeux = (page: Page) => page.locator('.c-game-filter__lien:visible');
const liste = (page: Page, nom: string) => page.locator(`.c-directory-filters__liste[name="${nom}"]`);
const parametres = (page: Page) => new URL(page.url()).searchParams;
const largeur = (page: Page) => page.viewportSize()!.width;
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const libelleTotal = (n: number) => new RegExp(`^${n}\\s(tournois?|tournaments?)$`);
const libelleFiltre = (n: number) => new RegExp(`^${n}\\s(résultats?|results?)$`);
/** La page est rendue et liste des tournois : sans quoi une panne ou une page vide satisferait une absence. */
async function attendreAnnuaire(page: Page): Promise<void> {
  await expect(total(page)).toBeVisible();
  await expect(noms(page).first()).toBeVisible();
}
/** Un clic pendant que React reprend la page se perd : attendre avant le premier clic d'un chargement. */
const attendreReprise = (page: Page) => attendreHydratation(page.locator('main'));
const capture = (page: Page, nom: string) =>
  page.screenshot({
    path: `resultats/captures/tournois-${nom}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });

async function ouvrirFiltres(page: Page): Promise<void> {
  if (largeur(page) < 1024) await page.getByRole('button', { name: /^(Filtres|Filters)$/ }).click();
}
/** Le tri : une feuille à ouvrir sous 768 px, des liens dans la page au-delà. */
async function ouvrirTri(page: Page): Promise<void> {
  if (largeur(page) < 768) await page.getByRole('button', { name: /^(Trier|Sort)/ }).click();
}

/** Le premier lieu ou la première communauté que l'annuaire applique avec au moins un résultat. */
async function filtreAvecResultat(request: APIRequestContext, nom: 'lieu' | 'communaute'): Promise<string> {
  const source = nom === 'lieu' ? 'lieux' : 'communautes';
  const reponse = (await (await request.get(`/api/v1/${source}`)).json()) as Record<string, { slug: string }[]>;
  for (const { slug } of reponse[source]!) {
    const annuaire = await lire(request, `?${nom}=${slug}`);
    if (annuaire.filtres[nom] && annuaire.total > 0) return `${nom}=${slug}`;
  }
  throw new Error(`Aucun filtre « ${nom} » avec un résultat dans la démonstration`);
}

for (const { prefixe, langue, accueil, titre } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil', titre: 'Tournois' },
  { prefixe: '/en', langue: 'en', accueil: 'Home', titre: 'Tournaments' },
] as const) {
  test(`${prefixe}${CHEMIN} : la première page, accessible, sans débordement`, async ({ page, request }, info) => {
    const annuaire = await lire(request, `?langue=${langue}`);
    const reponse = await page.goto(`${prefixe}${CHEMIN}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText(titre);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, titre]);
    await expect(total(page)).toHaveText(libelleTotal(annuaire.total));
    await expect(noms(page)).toHaveText(attendus(annuaire));
    expect(annuaire.tournois.map(({ slug }) => slug)).not.toContain(BROUILLON);
    const fiches = await page
      .locator('.c-tournament-directory__nom a')
      .evaluateAll((liens) => liens.map((a) => a.getAttribute('href')!));
    expect(fiches).toEqual(annuaire.tournois.map(({ slug }) => `${prefixe}/tournois/${slug}`));
    const calendrier = page.locator('main .c-tournament-view-switch a:not([aria-current])');
    await expect(calendrier).toHaveAttribute('href', `${prefixe}/calendrier`);
    for (const href of [...fiches, `${prefixe}/calendrier`]) {
      expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
    }
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await capture(page, `${langue}-${info.project.name}`);
  });

  test(`${prefixe}${CHEMIN} : filtres cumulés, lus par leurs puces`, async ({ page }, info) => {
    await page.goto(`${prefixe}${CHEMIN}?jeu=tekken-8&jeu=ea-fc-27&statut=a-venir&label=officiel&periode=3-mois`);

    await expect(puces(page)).toHaveCount(5);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await capture(page, `${langue}-filtres-${info.project.name}`);
  });
}

for (const requete of [
  'jeu=tekken-8',
  'jeu=tekken-8&jeu=ea-fc-27',
  'statut=a-venir',
  'statut=en-cours',
  'statut=termine',
  'statut=annule',
  'label=officiel',
  'label=communautaire',
  'categorie=open',
  'categorie=feminin',
  'categorie=jeunes',
  'categorie=veterans',
  'departement=littoral',
  'departement=en-ligne',
  'periode=30-jours',
  'periode=3-mois',
  'periode=saison',
]) {
  test(`le filtre « ${requete} » seul, puis ses puces le retirent`, async ({ page, request }) => {
    const filtre = await lire(request, `?${requete}`);
    const tous = await lire(request);
    // Un filtre sans donnée de démonstration ne contrôlerait rien
    expect(filtre.total).toBeGreaterThan(0);
    await page.goto(`${CHEMIN}?${requete}`);

    await expect(total(page)).toHaveText(libelleFiltre(filtre.total));
    await expect(noms(page)).toHaveText(attendus(filtre));
    await expect(puces(page)).toHaveCount(new URLSearchParams(requete).getAll(requete.split('=')[0]!).length);
    await attendreReprise(page);
    await page.locator('.c-filter-chips__tout').click();

    await expect(page).toHaveURL(/\/tournois$/);
    await expect(total(page)).toHaveText(libelleTotal(tous.total));
  });
}

for (const nom of ['lieu', 'communaute'] as const) {
  test(`le filtre « ${nom} » venu d’ailleurs : nommé, gardé, puis retiré`, async ({ page, request }) => {
    const requete = await filtreAvecResultat(request, nom);
    const filtre = await lire(request, `?${requete}`);
    await page.goto(`${CHEMIN}?${requete}`);

    await expect(noms(page)).toHaveText(attendus(filtre));
    await expect(puces(page)).toHaveText([new RegExp(filtre.filtres[nom]!.nom)]);
    await attendreReprise(page);
    await ouvrirTri(page);
    await page.getByRole('link', { name: 'Nom', exact: true }).click();
    await expect(page).toHaveURL(/tri=nom/);
    expect(parametres(page).get(nom)).toBe(requete.split('=')[1]);
    await page.locator('.c-filter-chips__lien').first().click();

    await expect(page).toHaveURL(/\/tournois\?tri=nom$/);
    await expect(puces(page)).toHaveCount(0);
  });
}

test('cumul avec recherche : chaque tri par-dessus, puis « Tout effacer »', async ({ page, request }) => {
  const source = (await lire(request, '?periode=3-mois&statut=a-venir')).tournois.find((t) => t.departement)!;
  const cumul = new URLSearchParams({
    q: source.nom.split(' ')[0]!,
    jeu: source.jeux[0]!.slug,
    statut: 'a-venir',
    label: source.label === 'officiel' ? 'officiel' : 'communautaire',
    departement: source.departement!.cle,
    periode: '3-mois',
  });
  cumul.append('jeu', 'mlbb');
  await page.goto(`${CHEMIN}?${cumul}`);
  await expect(puces(page)).toHaveCount(7);
  await attendreReprise(page);

  for (const [libelle, tri] of [
    ['Participants', '&tri=participants&sens=desc'],
    ['Nom', '&tri=nom&sens=asc'],
    ['Date', ''],
  ] as const) {
    await ouvrirTri(page);
    await page.locator('.c-directory-filters__lien').getByText(libelle, { exact: true }).click();
    await expect(page.locator('.c-directory-filters__lien[aria-current="true"]')).toHaveText(libelle);
    const attendu = await lire(request, `?${cumul}${tri}`);
    expect(attendu.total).toBeGreaterThan(0);
    await expect(noms(page)).toHaveText(attendus(attendu));
    await expect(puces(page)).toHaveCount(7);
  }
  await page.locator('.c-filter-chips__tout').click();

  await expect(puces(page)).toHaveCount(0);
  await expect(noms(page)).toHaveText(attendus(await lire(request)));
});

test('pagination : les filtres restent, et une page hors bornes montre la dernière', async ({ page, request }) => {
  const premiere = await lire(request, '?periode=3-mois');
  expect(premiere.total).toBeGreaterThan(premiere.par_page);
  const derniere = Math.ceil(premiere.total / premiere.par_page);
  const deuxieme = await lire(request, '?periode=3-mois&page=2');

  await page.goto(`${CHEMIN}?periode=3-mois`);
  await attendreReprise(page);
  await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();
  await expect(page).toHaveURL(/page=2/);
  expect(parametres(page).get('periode')).toBe('3-mois');
  await expect(noms(page)).toHaveText(attendus(deuxieme));

  await page.goto(`${CHEMIN}?periode=3-mois&page=999`);
  await expect(noms(page)).toHaveText(attendus(await lire(request, `?periode=3-mois&page=${derniere}`)));
  await expect(page.locator('main a[href*="page=999"]')).toHaveCount(0);
});

test('un tournoi annulé ne se voit qu’avec son filtre, un brouillon jamais', async ({ request }) => {
  const slugs = async (requete: string) => {
    const premiere = await lire(request, requete);
    const pages = Math.ceil(premiere.total / premiere.par_page);
    const suites = await Promise.all(
      Array.from({ length: Math.max(pages - 1, 0) }, (_, i) =>
        lire(request, `${requete}${requete ? '&' : '?'}page=${i + 2}`),
      ),
    );
    return [premiere, ...suites].flatMap(({ tournois }) => tournois.map(({ slug }) => slug));
  };

  expect(await slugs('')).not.toContain(ANNULE);
  expect(await slugs('?statut=annule')).toContain(ANNULE);
  for (const statut of ['', '?statut=a-venir', '?statut=en-cours', '?statut=termine', '?statut=annule']) {
    const liste = await slugs(statut);
    expect(liste.length, statut).toBeGreaterThan(0);
    expect(liste, statut).not.toContain(BROUILLON);
  }
});

// Une page par test : enchaînées, elles dépasseraient le délai sur une machine chargée
for (const prefixe of ['', '/en']) {
  for (const requete of ['', '?statut=a-venir', '?statut=en-cours', '?statut=termine', '?statut=annule']) {
    test(`${prefixe}${CHEMIN}${requete} : aucune inscription n’est proposée`, async ({ page }) => {
      await page.goto(`${prefixe}${CHEMIN}${requete}`);

      await attendreAnnuaire(page);
      await expect(page.locator('main')).not.toContainText(
        /Inscriptions ouvertes|Registration open|S.inscrire|Sign up|Register now/i,
      );
    });
  }
}

for (const [prefixe, message, action] of [
  ['', 'Aucun tournoi trouvé pour « zzzz »', 'Effacer les filtres'],
  ['/en', 'No tournament found for “zzzz”', 'Clear filters'],
] as const) {
  test(`${prefixe}${CHEMIN}?q=zzzz : un message, et un lien qui efface tout`, async ({ page }, info) => {
    await page.goto(`${prefixe}${CHEMIN}?q=zzzz`);

    await expect(page.locator('.c-empty-state__titre')).toHaveText(message);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await capture(page, `${prefixe ? 'en' : 'fr'}-vide-${info.project.name}`);
    await attendreReprise(page);
    await page.locator('.c-empty-state').getByRole('link', { name: action }).click();

    await expect(page).toHaveURL(new RegExp(`${prefixe}/tournois$`));
  });
}

test('des valeurs hostiles : 200, aucune erreur, aucune puce', async ({ page, request }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('console', (message) => {
    if (message.type() === 'error') erreurs.push(message.text());
  });
  const { total: tous } = await lire(request);

  for (const requete of ['?q=%25_%27%22%3Cscript%3E', '?q=%00']) {
    expect((await page.goto(`${CHEMIN}${requete}`))?.status(), requete).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  }
  const inconnues = '?jeu=..&jeu=zz&statut=x&departement=..&lieu=inconnu&communaute=%27&tri=x&sens=y&page=abc';
  expect((await page.goto(`${CHEMIN}${inconnues}`))?.status()).toBe(200);
  await expect(total(page)).toHaveText(libelleTotal(tous));
  await expect(page.locator('.c-filter-chips')).toHaveCount(0);
  expect(erreurs).toEqual([]);
});

for (const requete of ['?q=a', '?jeu=tekken-8', '?statut=termine', '?departement=en-ligne', '?periode=saison']) {
  test(`un filtre reconnu retire la page de l’index : ${requete}`, async ({ page }) => {
    await page.goto(`${CHEMIN}${requete}`);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
}

for (const requete of ['', '?page=2', '?tri=nom', '?jeu=inconnu', '?lieu=inconnu']) {
  test(`sans filtre reconnu, la page reste à l’index : '${requete}'`, async ({ page }) => {
    await page.goto(`${CHEMIN}${requete}`);

    await attendreAnnuaire(page);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
  });
}

test('zones tactiles de 44 px : fil, jeux, puces et lignes', async ({ page }) => {
  await page.goto(`${CHEMIN}?jeu=tekken-8&jeu=ea-fc-27`);
  // Sans élément à mesurer, chaque contrôle passerait
  await attendreAnnuaire(page);
  await expect(page.locator('.c-breadcrumb__lien').first()).toBeVisible();
  await expect(jeux(page).first()).toBeVisible();
  await expect(puces(page)).toHaveCount(2);

  expect(await zonesTropPetites(await page.locator('.c-breadcrumb__lien').all())).toEqual([]);
  expect(await zonesTropPetites(await jeux(page).all())).toEqual([]);
  expect(await zonesTropPetites(await page.locator('.c-filter-chips__lien').all())).toEqual([]);
  for (const ligne of await page.locator('.c-tournament-directory__ligne').all()) {
    expect((await ligne.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test('zones tactiles de 44 px : les pages', async ({ page }) => {
  await page.goto(`${CHEMIN}?periode=3-mois`);
  const liens = page.locator('.c-pagination__liste a:visible');
  await expect(liens.first()).toBeVisible();

  expect(await zonesTropPetites(await liens.all())).toEqual([]);
});

test('au clavier : chaque puce de jeu vient à l’écran', async ({ page }) => {
  await page.goto(CHEMIN);
  const premiere = jeux(page).first();
  await attendreHydratation(premiere);
  await premiere.focus();
  const nombre = await jeux(page).count();
  for (let rang = 0; rang < nombre; rang++) {
    await expect(jeux(page).nth(rang)).toBeFocused();
    await expect(jeux(page).nth(rang)).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Tab');
  }
});

test('volets « Filtres » sous 1024 px et « Trier » sous 768 px', async ({ page }) => {
  await page.goto(CHEMIN);
  const filtres = page.getByRole('button', { name: 'Filtres', exact: true });
  const tri = page.getByRole('button', { name: /^Trier/ });
  if (largeur(page) < 1024) {
    await expect(liste(page, 'statut')).toBeHidden();
    expect(await zonesTropPetites([filtres])).toEqual([]);
  } else {
    await expect(liste(page, 'statut')).toBeVisible();
    await expect(filtres).toBeHidden();
  }
  if (largeur(page) < 768) expect(await zonesTropPetites([tri])).toEqual([]);
  else await expect(tri).toBeHidden();
});

test('choisir dans une liste garde les deux jeux de l’adresse', async ({ page, request }) => {
  await page.goto(`${CHEMIN}?jeu=tekken-8&jeu=ea-fc-27`);
  await attendreHydratation(liste(page, 'statut'));
  await ouvrirFiltres(page);
  await liste(page, 'statut').selectOption('termine');

  await expect(page).toHaveURL(/statut=termine/);
  expect(parametres(page).getAll('jeu')).toEqual(['tekken-8', 'ea-fc-27']);
  await expect(noms(page)).toHaveText(attendus(await lire(request, '?jeu=tekken-8&jeu=ea-fc-27&statut=termine')));
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  // Trois tests : enchaînées, ces navigations approcheraient le délai sur une machine chargée
  const deux = ['tekken-8', 'ea-fc-27'];
  const deuxJeux = 'jeu=tekken-8&jeu=ea-fc-27';

  test('deux jeux survivent aux liens de jeux et à la recherche', async ({ page }) => {
    await page.goto(CHEMIN);
    await jeux(page).filter({ hasText: 'Tekken 8' }).click();
    // « waitForURL » attend aussi la feuille de style, sans laquelle les deux emplacements se voient
    await page.waitForURL(/jeu=tekken-8/);
    await jeux(page).filter({ hasText: 'EA FC 27' }).click();
    await expect(page).toHaveURL(/jeu=ea-fc-27/);

    await page.getByRole('searchbox').fill('o');
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page).toHaveURL(/q=o/);
    expect(parametres(page).getAll('jeu')).toEqual(deux);
  });

  test('deux jeux et la recherche survivent aux listes par « Appliquer »', async ({ page }) => {
    await page.goto(`${CHEMIN}?q=o&${deuxJeux}`);
    await ouvrirFiltres(page);
    await liste(page, 'periode').selectOption('3-mois');
    await page.getByRole('button', { name: 'Appliquer' }).click();

    await expect(page).toHaveURL(/periode=3-mois/);
    expect(parametres(page).getAll('jeu')).toEqual(deux);
    expect(parametres(page).get('q')).toBe('o');
  });

  test('deux jeux survivent au tri et au retrait d’une puce', async ({ page }) => {
    await page.goto(`${CHEMIN}?q=o&${deuxJeux}&periode=3-mois`);
    await ouvrirTri(page);
    await page.getByRole('link', { name: 'Participants' }).click();
    await expect(page).toHaveURL(/tri=participants/);
    expect(parametres(page).getAll('jeu')).toEqual(deux);

    await page.locator('.c-filter-chips__lien', { hasText: '« o »' }).click();
    await expect(page).not.toHaveURL(/q=o/);
    expect(parametres(page).getAll('jeu')).toEqual(deux);
    expect(parametres(page).get('tri')).toBe('participants');
  });

  test('les pages par leurs liens', async ({ page }) => {
    await page.goto(`${CHEMIN}?periode=3-mois`);
    await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();

    await expect(page).toHaveURL(/page=2/);
    expect(parametres(page).get('periode')).toBe('3-mois');
  });
});

test('à partir de 1024 px, les inscrits sur leurs places tiennent sur une ligne en anglais', async ({ page }) => {
  test.skip(largeur(page) < 1024, 'Une rangée de colonnes à partir de 1024 px');
  await page.goto(`/en${CHEMIN}`);
  await attendreHydratation(page.locator('main'));

  // Le plus long texte courant : sinon le mot se coupe en deux
  const lignesDeTexte = await page
    .locator('.c-tournament-directory__inscrits')
    .first()
    .evaluate((e) => {
      e.textContent = '112\u00a0/\u00a0128\u00a0registered';
      return Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight));
    });
  expect(lignesDeTexte).toBe(1);
});

test('des noms très longs ne font rien déborder', async ({ page }) => {
  for (const prefixe of ['', '/en']) {
    await page.goto(`${prefixe}${CHEMIN}`);
    // Un texte changé avant la reprise par React ferait une erreur d’hydratation
    await attendreHydratation(page.locator('main'));
    await expect(noms(page).first()).toBeVisible();
    await page.locator('.c-tournament-directory__nom, .c-tournament-directory__salle').evaluateAll((elements) => {
      for (const element of elements) element.textContent = `Championnatinterdépartemental${'e'.repeat(60)} final`;
    });

    expect(await debordement(page), prefixe).toBe(0);
  }
});
