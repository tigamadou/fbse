// Annuaire des communautés, avec les données de « make e2e-fixtures » (apps/api/apps/communautes/demo.py). Les attendus
// sont lus dans l'API : les cas voulus se trouvent par leurs propriétés, et chacun doit exister.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { responsableDuLieuHabituel } from '../outils/lieu-habituel';
import { zonesTropPetites } from '../outils/zone-tactile';

type Ligne = {
  slug: string;
  nom: string;
  sigle: string;
  ville: string | null;
  departement: { cle: string } | null;
  jeux: { slug: string }[];
  membres: number;
  plateformes: { service: string; nom: string }[];
  lien: { prefixe: string; code: string };
};
type Annuaire = {
  base: number;
  total: number;
  membres: number;
  departements: number;
  communautes: Ligne[];
};

const PAR_PAGE = 12;
const CHEMIN = '/communautes';

const lire = async (request: APIRequestContext, requete = ''): Promise<Annuaire> =>
  (await request.get(`/api/v1/communautes${requete}`)).json();

/** Toutes les communautés publiées, dans l'ordre par défaut. */
async function toutes(request: APIRequestContext): Promise<Ligne[]> {
  const premiere = await lire(request);
  const lignes = [...premiere.communautes];
  for (let page = 2; page <= Math.ceil(premiere.total / PAR_PAGE); page += 1) {
    lignes.push(...(await lire(request, `?page=${page}`)).communautes);
  }
  return lignes;
}

const attendus = ({ communautes }: Annuaire) => communautes.map(({ nom }) => nom);
const noms = (page: Page) => page.locator('.c-community-directory__titre');
const carte = (page: Page, nom: string) =>
  page.locator('.c-community-directory__carte', { has: page.getByRole('heading', { name: nom, exact: true }) });
const total = (page: Page) => page.locator('.p-communautes__total');
const puces = (page: Page) => page.locator('.c-filter-chips__puce');
const parametres = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const largeur = (page: Page) => page.viewportSize()!.width;
const liste = (page: Page, nom: string) => page.locator(`.c-directory-filters__liste[name="${nom}"]`);
const libelleFiltre = (n: number) => new RegExp(`^${n}\\srésultats?$`);

/** Le tri : une feuille à ouvrir sous 768 px, des liens dans la page au-delà. */
async function ouvrirTri(page: Page): Promise<void> {
  if (largeur(page) < 768) await page.getByRole('button', { name: /^(Trier|Sort)/ }).click();
}

const capturer = async (page: Page, nom: string) => {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `resultats/captures/${nom}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });
};

/** La redirection est lue, jamais suivie : c'est la seule réponse qui connaît l'adresse du groupe. */
async function adresseDuGroupe(request: APIRequestContext, chemin: string): Promise<string> {
  const reponse = await request.get(chemin, { maxRedirects: 0 });
  expect(reponse.status(), chemin).toBe(302);
  return reponse.headers()['location']!;
}

for (const { prefixe, langue, accueil, titre, membres } of [
  { prefixe: '', langue: 'fr', accueil: 'Accueil', titre: 'Communautés', membres: 'membres déclarés' },
  { prefixe: '/en', langue: 'en', accueil: 'Home', titre: 'Communities', membres: 'declared members' },
] as const) {
  test(`${prefixe}${CHEMIN} : trois totaux, cartes, accessible, sans débordement`, async ({ page, request }, info) => {
    const annuaire = await lire(request);
    const lignes = await toutes(request);
    expect(annuaire.departements).toBe(new Set(lignes.flatMap(({ departement }) => departement?.cle ?? [])).size);
    expect(annuaire.membres).toBe(lignes.reduce((somme, ligne) => somme + ligne.membres, 0));
    expect(annuaire.base).toBeGreaterThan(PAR_PAGE);
    const reponse = await page.goto(`${prefixe}${CHEMIN}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveText(titre);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([accueil, titre]);
    const chiffres = (await total(page).innerText()).replace(/(?<=\d)[\s,.](?=\d{3})/g, '');
    expect(chiffres.match(/\d+/g)!.map(Number)).toEqual([annuaire.base, annuaire.membres, annuaire.departements]);
    expect(chiffres).toContain(membres);
    await expect(noms(page)).toHaveText(attendus(annuaire));
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await capturer(page, `communautes-${langue}-${info.project.name}`);
  });
}

test('les cibles des cartes et de l’introduction font 44 px', async ({ page }) => {
  await page.goto(CHEMIN);
  await page.evaluate(() => document.fonts.ready);

  const cibles = page.locator(
    '.c-community-directory a:visible, .p-communautes__referencer, .c-breadcrumb__lien:visible',
  );
  expect(await cibles.count()).toBeGreaterThan(PAR_PAGE);
  expect(await zonesTropPetites(await cibles.all())).toEqual([]);
});

// Écran 20a : au bout de la rangée des filtres à partir de 1440 px, avec l'introduction en dessous
for (const prefixe of ['', '/en']) {
  test(`${prefixe}${CHEMIN} : « Référencer » au bout de la rangée des filtres sur grand écran`, async ({ page }) => {
    await page.goto(`${prefixe}${CHEMIN}`);
    await page.evaluate(() => document.fonts.ready);
    const boite = async (selecteur: string) => (await page.locator(selecteur).first().boundingBox())!;
    const lien = await boite('.p-communautes__referencer');
    const recherche = await boite('.c-search-box');

    if (largeur(page) < 1440) {
      expect(lien.y + lien.height).toBeLessThanOrEqual(recherche.y);
      return;
    }
    const barre = await boite('.p-communautes__commandes');
    const milieu = lien.y + lien.height / 2;
    for (const selecteur of ['.c-search-box', '.c-directory-filters__liste[name="jeu"]']) {
      const { y, height } = await boite(selecteur);
      expect(Math.abs(y + height / 2 - milieu), selecteur).toBeLessThanOrEqual(2);
    }
    const type = await boite('.c-directory-filters__liste[name="type"]');
    expect(Math.abs(type.y + type.height / 2 - milieu)).toBeLessThanOrEqual(2);
    expect(lien.x).toBeGreaterThanOrEqual(type.x + type.width);
    expect(Math.abs(lien.x + lien.width - (barre.x + barre.width))).toBeLessThanOrEqual(1);
  });
}

test('la recherche porte sur le nom et le sigle', async ({ page }) => {
  await page.goto(CHEMIN);
  const champ = page.getByRole('searchbox');
  await attendreHydratation(champ);
  await champ.fill('tkc');
  await champ.press('Enter');

  await expect(page).toHaveURL(/q=tkc/);
  await expect(noms(page)).toHaveText(['Tekken Cotonou']);
  await expect(total(page)).toHaveText(libelleFiltre(1));

  await page.goto(`${CHEMIN}?q=Parakou`);
  await expect(noms(page)).not.toHaveCount(0);
  for (const nom of await noms(page).allInnerTexts()) expect(nom).toContain('Parakou');
});

for (const [nom, valeur] of [
  ['jeu', 'tekken-8'],
  ['ville', 'Cotonou'],
  ['departement', 'littoral'],
  ['type', 'scolaire'],
] as const) {
  test(`le filtre « ${nom} » seul, puis sa puce le retire`, async ({ page, request }) => {
    const filtre = await lire(request, `?${nom}=${valeur}`);
    const base = await lire(request);
    expect(filtre.total).toBeGreaterThan(0);
    expect(filtre.total).toBeLessThan(base.total);
    await page.goto(CHEMIN);
    await attendreHydratation(liste(page, nom));
    if (largeur(page) < 1024) await page.getByRole('button', { name: 'Filtres', exact: true }).click();
    await liste(page, nom).selectOption(valeur);

    await expect(page).toHaveURL(new RegExp(`${nom}=${valeur}`));
    await expect(total(page)).toHaveText(libelleFiltre(filtre.total));
    await expect(noms(page)).toHaveText(attendus(filtre));
    await expect(puces(page)).toHaveCount(1);
    // Sous 1024 px, le volet resté ouvert couvre la puce
    await page.keyboard.press('Escape');
    await page.locator('.c-filter-chips__lien').first().click();

    await expect(page).toHaveURL(/\/communautes$/);
    await expect(puces(page)).toHaveCount(0);
  });
}

test('filtres cumulés, chaque puce retire le sien ; ville et département écartent les nationales', async ({
  page,
  request,
}) => {
  const nationales = (await toutes(request)).filter(({ ville }) => !ville).map(({ nom }) => nom);
  expect(nationales.length).toBeGreaterThan(0);
  for (const requete of ['?ville=Cotonou', '?departement=littoral']) {
    const filtre = await lire(request, requete);
    expect(filtre.communautes.filter(({ ville }) => !ville)).toEqual([]);
    await page.goto(`${CHEMIN}${requete}`);
    for (const nom of nationales) await expect(carte(page, nom)).toHaveCount(0);
  }

  const cumul = '?jeu=tekken-8&ville=Cotonou&type=joueurs';
  const attendu = await lire(request, cumul);
  expect(attendus(attendu)).toContain('Tekken Cotonou');
  await page.goto(`${CHEMIN}${cumul}`);

  await expect(noms(page)).toHaveText(attendus(attendu));
  await expect(puces(page)).toHaveText([/Tekken 8/, /Cotonou/, /Joueurs/]);
  for (const [rang, retire] of ['jeu', 'ville', 'type'].entries()) {
    const href = await page.locator('.c-filter-chips__lien').nth(rang).getAttribute('href');
    const restant = new URL(href!, 'http://site').searchParams;
    expect(restant.has(retire)).toBe(false);
    expect([...restant.keys()]).toHaveLength(2);
  }
  await page.locator('.c-filter-chips__tout').click();

  await expect(page).toHaveURL(/\/communautes$/);
});

test('le tri « Nom » puis le retour à « Membres »', async ({ page, request }) => {
  const parNom = await lire(request, '?tri=nom');
  expect(attendus(parNom)).not.toEqual(attendus(await lire(request)));
  await page.goto(CHEMIN);

  for (const [libelle, annuaire] of [
    ['Nom, A à Z', parNom],
    ['Membres', await lire(request)],
  ] as const) {
    await ouvrirTri(page);
    await page.getByRole('link', { name: libelle }).click();
    await expect(page.locator('.c-directory-filters__lien[aria-current="true"]')).toHaveText(libelle);
    await expect(noms(page)).toHaveText(attendus(annuaire));
  }
});

test('pagination : la page 2 diffère de la première, et une page hors bornes montre la dernière', async ({
  page,
  request,
}) => {
  const [premiere, deuxieme] = [await lire(request), await lire(request, '?page=2')];
  expect(attendus(deuxieme)).not.toEqual(attendus(premiere));

  await page.goto(CHEMIN);
  await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();
  await expect(page).toHaveURL(/page=2/);
  await expect(noms(page)).toHaveText(attendus(deuxieme));

  await page.goto(`${CHEMIN}?page=999`);
  await expect(noms(page)).toHaveText(attendus(deuxieme));
});

for (const [prefixe, message, action] of [
  ['', 'Aucune communauté trouvée pour « zzzz »', 'Tout effacer'],
  ['/en', 'No community found for “zzzz”', 'Clear all'],
] as const) {
  test(`${prefixe}${CHEMIN}?q=zzzz : un message, et un lien qui efface tout`, async ({ page }) => {
    await page.goto(`${prefixe}${CHEMIN}?q=zzzz`);

    await expect(page.locator('.c-empty-state__titre')).toHaveText(message);
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.locator('.c-empty-state').getByRole('link', { name: action }).click();

    await expect(page).toHaveURL(new RegExp(`${prefixe}/communautes$`));
  });
}

test('des valeurs hostiles : 200, aucune erreur, et les valeurs inconnues ne filtrent rien', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('console', (message) => {
    if (message.type() === 'error') erreurs.push(message.text());
  });

  for (const requete of ['?q=%25_%27%22%3Cscript%3E', '?q=%00', `?ville=${'a'.repeat(61)}`]) {
    expect((await page.goto(`${CHEMIN}${requete}`))?.status(), requete).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  }
  const inconnues = '?page=abc&jeu=inconnu&departement=..&ville=inconnue&type=x&sens=x&tri=y';
  expect((await page.goto(`${CHEMIN}${inconnues}`))?.status()).toBe(200);
  await expect(page.locator('.c-filter-chips')).toHaveCount(0);
  await expect(total(page)).not.toHaveText(/résultat/);
  expect(erreurs).toEqual([]);
});

// La balise est dans la réponse du serveur : neuf adresses se lisent sans les charger dans le navigateur
test('seuls la recherche et les filtres retirent la page de l’index', async ({ request }) => {
  const balise = async (requete: string) => {
    const reponse = await request.get(`${CHEMIN}${requete}`);
    expect(reponse.status(), requete).toBe(200);
    return /<meta name="robots" content="noindex/.test(await reponse.text());
  };

  for (const requete of ['?q=a', '?jeu=tekken-8', '?ville=Cotonou', '?departement=littoral', '?type=joueurs']) {
    expect(await balise(requete), requete).toBe(true);
  }
  for (const requete of ['', '?page=2', '?tri=nom', '?jeu=inconnu']) {
    expect(await balise(requete), requete).toBe(false);
  }
});

test('les cas voulus : nationale, sans lien publié, trois jeux, nom très long', async ({ page, request }, info) => {
  const lignes = await toutes(request);
  const nationale = lignes.find(({ ville }) => !ville)!;
  const sansLien = lignes.find(({ plateformes }) => plateformes.length === 0)!;
  const troisJeux = lignes.find(({ jeux }) => jeux.length >= 3)!;
  const longue = lignes.find(({ nom }) => nom.length > 60)!;
  for (const cas of [nationale, sansLien, troisJeux, longue]) expect(cas).toBeDefined();
  const montrer = async (ligne: Ligne) => {
    await page.goto(`${CHEMIN}?q=${encodeURIComponent(ligne.nom)}`);
    return carte(page, ligne.nom);
  };

  await expect((await montrer(nationale)).locator('.c-community-directory__infos')).toContainText('Nationale');
  await expect((await montrer(troisJeux)).locator('.c-community-directory__infos')).toContainText('Multi-jeux');

  const fermee = await montrer(sansLien);
  await expect(fermee.getByRole('link', { name: 'Voir la fiche' })).toHaveAttribute(
    'href',
    `${CHEMIN}/${sansLien.slug}`,
  );
  await expect(fermee.getByRole('link', { name: /Rejoindre/ })).toHaveCount(0);
  await expect(fermee.locator('.c-community-directory__qr')).toHaveCount(0);

  await montrer(longue);
  expect(await debordement(page)).toBe(0);
  await capturer(page, `communautes-nom-long-${info.project.name}`);
});

test('« Rejoindre » passe par le lien court, à toute largeur', async ({ page, request }) => {
  const annuaire = await lire(request);
  await page.goto(CHEMIN);

  for (const { nom, plateformes, lien } of annuaire.communautes.filter((ligne) => ligne.plateformes.length > 0)) {
    const bouton = carte(page, nom).getByRole('link', { name: `Rejoindre · ${plateformes[0]!.nom}` });
    await expect(bouton).toBeVisible();
    await expect(bouton).toHaveAttribute('href', `/${lien.prefixe}/${lien.code}/${plateformes[0]!.service}`);
    await expect(bouton).toHaveAttribute('rel', /nofollow/);
  }
});

for (const { prefixe, verbe, onglet } of [
  { prefixe: '', verbe: 'Rejoindre', onglet: '(nouvel onglet)' },
  { prefixe: '/en', verbe: 'Join', onglet: '(opens in a new tab)' },
]) {
  test(`${prefixe}${CHEMIN} : « ${verbe} » annonce la communauté et le nouvel onglet`, async ({ page, request }) => {
    const annuaire = await lire(request);
    await page.goto(`${prefixe}${CHEMIN}`);
    const echapper = (texte: string) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const lignes = annuaire.communautes.filter((ligne) => ligne.plateformes.length > 0);
    expect(lignes.length).toBeGreaterThan(0);

    for (const { nom, plateformes } of lignes) {
      const attendu = `^${verbe} · ${plateformes[0]!.nom}\\s*, ${echapper(nom)} ${echapper(onglet)}$`;
      await expect(carte(page, nom).locator('.c-community-directory__actions > a.c-button')).toHaveAccessibleName(
        new RegExp(attendu),
      );
    }
  });
}

test('aucun QR à l’ouverture ; l’icône ouvre le code, servi', async ({ page }, info) => {
  const demandes: string[] = [];
  page.on('request', (requete) => {
    const { pathname } = new URL(requete.url());
    if (pathname.includes('/qr/k/')) demandes.push(pathname);
  });
  await page.goto(CHEMIN, { waitUntil: 'networkidle' });
  const icone = carte(page, 'Tekken Cotonou').locator('.c-community-directory__qr');
  await attendreHydratation(icone);
  expect(demandes).toEqual([]);

  const image = page.waitForResponse((reponse) => reponse.url().endsWith('/qr/k/tkc/wa.svg'));
  await icone.click();

  expect((await image).status()).toBe(200);
  const modale = page.getByRole('dialog', { name: 'Tekken Cotonou' });
  const code = modale.getByRole('img', { name: /^QR code vers .*\/k\/tkc\/wa$/ });
  await expect(code).toBeVisible();
  await expect.poll(() => code.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(modale.locator('.c-community-directory__adresse')).toContainText('/k/tkc/wa');
  await expect(modale.getByRole('link', { name: 'Voir la fiche' })).toHaveAttribute('href', `${CHEMIN}/tekken-cotonou`);
  expect(demandes).toEqual(['/qr/k/tkc/wa.svg']);
  await verifierAccessibilite(page);
  await page.screenshot({ path: `resultats/captures/communautes-modale-${info.project.name}.png` });

  await page.keyboard.press('Escape');
  await expect(modale).toBeHidden();
  await expect(icone).toBeFocused();
});

// Les routes réelles, pour chaque communauté qui a un lien : image et plein écran, dans les deux langues
test('le code et le plein écran de chaque carte sont servis', async ({ request }) => {
  const adresses = (await toutes(request))
    .filter(({ plateformes }) => plateformes.length > 0)
    .flatMap(({ plateformes, lien }) => {
      const chemin = `/qr/${lien.prefixe}/${lien.code}/${plateformes[0]!.service}`;
      return [`${chemin}.svg`, chemin, `/en${chemin}`];
    });
  expect(adresses.length).toBeGreaterThan(PAR_PAGE);

  const absentes = await Promise.all(
    adresses.map(async (adresse) => ((await request.get(adresse)).status() === 200 ? null : adresse)),
  );
  expect(absentes.filter(Boolean)).toEqual([]);
});

test('ni adresse de groupe ni responsable d’un lieu dans la page, ses données et l’API', async ({ page, request }) => {
  // Seule communauté de la démonstration à avoir un lieu habituel : elle est sur la première page
  const prives = await responsableDuLieuHabituel(request, 'tekken-cotonou');
  for (const requete of ['', '?page=2']) {
    await page.goto(`${CHEMIN}${requete}`);
    const chemins = await page
      .locator('a[href^="/k/"]')
      .evaluateAll((liens) => liens.map((lien) => lien.getAttribute('href')!));
    expect(chemins.length).toBeGreaterThan(0);
    const serialisee = await request.get(`${CHEMIN}${requete}`, { headers: { RSC: '1' } });
    // Sans ce témoin, une réponse vide ou une page HTML passerait
    expect(serialisee.headers()['content-type'], requete).toContain('text/x-component');
    const donnees = await serialisee.text();
    expect(donnees, requete).toContain(chemins[0]!);
    const corps = [
      await page.content(),
      await (await request.get(`${CHEMIN}${requete}`)).text(),
      donnees,
      await (await request.get(`/api/v1/communautes${requete}`)).text(),
    ];
    if (!requete) expect(donnees).toContain('Tekken Cotonou');
    for (const prive of prives) {
      for (const texte of corps) expect(texte, prive).not.toContain(prive);
    }

    for (const chemin of chemins) {
      const groupe = await adresseDuGroupe(request, chemin);
      for (const texte of corps) expect(texte, chemin).not.toContain(groupe.replace('https://', ''));
    }
  }
});

test('« Référencer ma communauté » ouvre le contact avec l’objet choisi', async ({ page }) => {
  await page.goto(CHEMIN);
  await page.getByRole('link', { name: 'Référencer ma communauté' }).click();

  await expect(page).toHaveURL(/\/contact\?objet=referencement$/);
  await expect(page.locator('#champ-objet')).toHaveValue('referencement');
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('recherche et filtres par envoi, tri et pages par leurs liens, QR en plein écran', async ({ page }) => {
    await page.goto(CHEMIN);
    await page.getByRole('searchbox').fill('o');
    await page.getByRole('button', { name: 'Rechercher' }).click();
    await expect(page).toHaveURL(/q=o/);

    if (largeur(page) < 1024) await page.getByRole('button', { name: 'Filtres', exact: true }).click();
    await liste(page, 'ville').selectOption('Cotonou');
    await page.getByRole('button', { name: 'Appliquer' }).click();
    await expect(page).toHaveURL(/ville=Cotonou/);
    expect(parametres(page)).toMatchObject({ q: 'o', ville: 'Cotonou' });

    await ouvrirTri(page);
    await page.getByRole('link', { name: 'Nom, A à Z' }).click();
    await expect(page).toHaveURL(/tri=nom/);
    expect(parametres(page)).toMatchObject({ q: 'o', ville: 'Cotonou', tri: 'nom' });

    await page.goto(`${CHEMIN}?tri=nom`);
    await page.locator('.c-pagination__liste a[href$="page=2"]:visible').first().click();
    await expect(page).toHaveURL(/page=2/);
    expect(parametres(page)).toEqual({ tri: 'nom', page: '2' });

    await page.goto(`${CHEMIN}?q=tkc`);
    await carte(page, 'Tekken Cotonou').locator('.c-community-directory__qr').click();
    await expect(page).toHaveURL(/\/qr\/k\/tkc\/wa$/);
    await expect(page.locator('h1')).toHaveCount(1);
  });
});
