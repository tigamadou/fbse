// Page d'un tournoi et ses participants, avec les données de « make e2e-fixtures » (apps/api/apps/tournois/demo_liste.py
// et apps/api/apps/inscriptions/demo.py). Elles sont datées du jour du chargement : aucune date n'est écrite ici.
import { type APIRequestContext, expect, type Page, test, type TestInfo } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Ligne = { slug: string };
type Fiche = {
  slug: string;
  nom: string;
  statut: 'a-venir' | 'en-cours' | 'termine' | 'annule';
  categorie: string;
  en_ligne: boolean;
  inscrits: number;
  heure: string | null;
  image: unknown;
  participation: number;
  presentation: string;
  deroule: unknown[];
  reglement: { points: string[]; document: unknown };
  jeux: { slug: string; nom: string; participants: 'joueurs' | 'teams'; places: number | null; inscrits: number }[];
  lien: { prefixe: string; code: string };
};
type Participants = {
  base: number;
  total: number;
  par_page: number;
  non_affiches: number;
  joueurs: { slug: string; pseudo: string; nom: string | null }[];
  teams: { slug: string; nom: string }[];
};

// Constantes de la démonstration : le brouillon (tournois/demo_liste.py), et ceux qu'aucune page ne doit nommer
// (joueurs/demo.py : MINEURS et MASQUES). L'adresse est celle que l'API tire du pseudo : le souligné est gardé.
const BROUILLON = { slug: 'open-des-collines', nom: 'Open des Collines' };
const MINEURS = [
  { pseudo: 'Dossou_FC', slug: 'dossou_fc' },
  { pseudo: 'Mini_Striker', slug: 'mini_striker' },
  { pseudo: 'Kiki229', slug: 'kiki229' },
  { pseudo: 'Lys', slug: 'lys' },
  { pseudo: 'Sans_Age', slug: 'sans_age' },
];
const NON_AFFICHABLES = [...MINEURS, { pseudo: 'Masque_Demo', slug: 'masque_demo' }];
const NOMS_NON_AFFICHABLES = ['Vodounon'];

const motEntier = (nom: string) => new RegExp(`(?<![\\p{L}\\p{N}_])${nom}(?![\\p{L}\\p{N}_])`, 'u');

/** Les noms et les adresses interdits présents dans un texte. */
const fuites = (corps: string): string[] => [
  ...[...NON_AFFICHABLES.map((j) => j.pseudo), ...NOMS_NON_AFFICHABLES].filter((nom) => motEntier(nom).test(corps)),
  ...NON_AFFICHABLES.map((j) => `/joueurs/${j.slug}`).filter((adresse) => corps.includes(adresse)),
];

const json = async <T>(request: APIRequestContext, adresse: string): Promise<T> => {
  const reponse = await request.get(adresse);
  expect(reponse.status(), adresse).toBe(200);
  return reponse.json();
};

let publies: Promise<Fiche[]> | undefined;

/** Toutes les fiches publiées, lues une fois par processus. */
function fiches(request: APIRequestContext): Promise<Fiche[]> {
  publies ??= (async () => {
    const lignes: Ligne[] = [];
    for (const statut of ['', 'termine', 'annule']) {
      for (let page = 1; ; page += 1) {
        const lue = await json<{ total: number; par_page: number; tournois: Ligne[] }>(
          request,
          `/api/v1/tournois?statut=${statut}&page=${page}`,
        );
        lignes.push(...lue.tournois);
        if (page * lue.par_page >= lue.total) break;
      }
    }
    return Promise.all(lignes.map(({ slug }) => json<Fiche>(request, `/api/v1/tournois/${slug}`)));
  })();
  return publies;
}

const CAS = {
  // Plus d'une page de joueurs : l'Étape 3, à 112 inscrits dont 3 non affichés
  plein: (f: Fiche) => f.inscrits > 96 && f.jeux.length === 1 && f.jeux[0]!.participants === 'joueurs',
  teams: (f: Fiche) => f.en_ligne && f.inscrits > 0 && f.jeux[0]!.participants === 'teams',
  multi: (f: Fiche) => f.jeux.length > 1 && f.inscrits > 0,
  annule: (f: Fiche) => f.statut === 'annule',
  termine: (f: Fiche) => f.statut === 'termine' && f.inscrits > 0 && f.jeux[0]!.participants === 'teams',
  sansInscrit: (f: Fiche) => f.statut === 'a-venir' && f.inscrits === 0 && Boolean(f.image),
  sobre: (f: Fiche) => !f.image && !f.heure && f.statut === 'a-venir',
  jeunes: (f: Fiche) => f.categorie === 'jeunes' && f.inscrits > 0,
  complet: (f: Fiche) => f.jeux.some((j) => j.places !== null && j.inscrits === j.places),
  payant: (f: Fiche) => f.participation > 0,
};

/** La fiche d'un cas ; le test échoue si la démonstration ne l'a plus. */
async function cas(request: APIRequestContext, nom: keyof typeof CAS): Promise<Fiche> {
  const trouvee = (await fiches(request)).find(CAS[nom]);
  expect(trouvee, `cas de démonstration manquant : ${nom}`).toBeDefined();
  return trouvee!;
}

const page1 = (request: APIRequestContext, slug: string, requete = '') =>
  json<Participants>(request, `/api/v1/tournois/${slug}/participants${requete}`);

const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const titresDesBlocs = (page: Page) => page.locator('.p-tournoi__blocs > div > section > h2');
const partager = (page: Page) => page.locator('.c-tournament-header__actions .c-share-panel__declencheur');
const agenda = (page: Page) => page.locator('.c-tournament-header__actions a[href*="agenda.ics"]');
const cartes = (page: Page) => page.locator('.c-participant-list__carte');
const onglet = (page: Page, rang: number) => page.locator('.c-tabs__onglet').nth(rang);
// Les nombres s'écrivent avec des espaces insécables
const texte = async (page: Page, selecteur: string) =>
  (await page.locator(selecteur).innerText()).replace(/\s+/g, ' ').trim();
const evenement = async (page: Page) =>
  JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);

async function capturer(page: Page, info: TestInfo, nom: string): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = Array.from(document.querySelectorAll<HTMLImageElement>('main img'));
    await Promise.all(images.map((image) => ((image.loading = 'eager'), image.decode())));
    window.scrollTo(0, 0);
  });
  await page.screenshot({
    path: `resultats/captures/tournoi-${nom}-${info.project.name}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });
}

const CIBLES = [
  '.c-breadcrumb__lien',
  '.c-tournament-header__actions > *:not(dialog)',
  '.c-tournament-header__fait a',
  '.c-tabs__onglet',
  '.c-share-card a',
  '.p-tournoi__organisateur a',
  '.c-tournament-info__itineraire',
  '.c-tournament-rules__document',
  '.p-tournoi__jeu',
  '.c-participant-list a',
  '.c-pagination a:visible',
].join(', ');

/** Les contrôles communs à toute page montrée. */
async function verifier(page: Page): Promise<void> {
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('main :is(section, div, ul, ol, dl, nav):empty:not([aria-hidden])')).toHaveCount(0);
  await verifierAccessibilite(page);
  expect(await debordement(page)).toBe(0);
}

// Les deux routes ne sont pas préchauffées : leur compilation ne doit pas s'ajouter à la première navigation
test.beforeAll(async ({ request }) => {
  test.setTimeout(180_000);
  const { slug } = await cas(request, 'plein');
  for (const adresse of [`/tournois/${slug}`, `/tournois/${slug}/participants`]) {
    await request.get(adresse, { timeout: 120_000 });
  }
});

const LANGUES = [
  {
    prefixe: '',
    langue: 'fr',
    fil: ['Accueil', 'Compétitions', 'Tournois'],
    blocs: ['Présentation', 'Déroulé', 'Règlement', 'Informations pratiques', 'Partager le tournoi', 'Organisateur'],
  },
  {
    prefixe: '/en',
    langue: 'en',
    fil: ['Home', 'Competitions', 'Tournaments'],
    blocs: ['Overview', 'Schedule', 'Rules', 'Practical information', 'Share the tournament', 'Organiser'],
  },
] as const;

// Les autres cas, chacun dans son test : chargées à la suite, ces pages approchaient la limite d'un seul test
const AUTRES_PAGES: [keyof typeof CAS, '' | '/participants'][] = [
  ['teams', ''],
  ['teams', '/participants'],
  ['multi', ''],
  ['multi', '/participants'],
  ['termine', ''],
  ['termine', '/participants'],
  ['jeunes', '/participants'],
  ['annule', ''],
  ['sobre', ''],
  ['payant', ''],
  ['complet', ''],
];

for (const { prefixe, langue, fil, blocs } of LANGUES) {
  test(`présentation ${langue} : la page complète, accessible, sans débordement`, async ({ page, request }, info) => {
    const { slug } = await cas(request, 'plein');
    // Le nom servi dans la langue de la page
    const fiche = await json<Fiche>(request, `/api/v1/tournois/${slug}?langue=${langue}`);
    const reponse = await page.goto(`${prefixe}/tournois/${slug}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('.c-breadcrumb__etape')).toContainText([...fil, fiche.nom]);
    await expect(titresDesBlocs(page)).toHaveText([...blocs]);
    await expect(page.locator('.c-tabs__onglet')).toHaveCount(2);
    await verifier(page);
    expect(await zonesTropPetites(await page.locator(CIBLES).all())).toEqual([]);
    await capturer(page, info, `presentation-${langue}`);
  });

  test(`participants ${langue} : la liste, accessible, sans débordement`, async ({ page, request }, info) => {
    test.slow();
    const fiche = await cas(request, 'plein');
    await page.goto(`${prefixe}/tournois/${fiche.slug}/participants`);

    await expect(page.locator('h2.p-tournoi__titre')).toHaveText('Participants');
    await expect(cartes(page)).toHaveCount(48);
    await verifier(page);
    expect(await zonesTropPetites(await page.locator(CIBLES).all())).toEqual([]);
    await capturer(page, info, `participants-${langue}`);
  });
}

for (const { prefixe, langue } of LANGUES) {
  for (const [nom, suite] of AUTRES_PAGES) {
    const partie = suite ? 'participants' : 'présentation';
    test(`cas « ${nom} », ${partie} ${langue} : ni bloc vide ni débordement`, async ({ page, request }, info) => {
      // La limite est celle que ces pages avaient ensemble : chacune en reste loin, même sur une machine chargée
      test.slow();
      const { slug } = await cas(request, nom);
      expect((await page.goto(`${prefixe}/tournois/${slug}${suite}`))?.status()).toBe(200);
      await verifier(page);
      await capturer(page, info, `${nom}${suite.replace('/', '-')}-${langue}`);
    });
  }
}

test.describe('depuis un autre fuseau', () => {
  test.use({ timezoneId: 'America/Los_Angeles' });

  test('la date et l’heure sont celles du Bénin', async ({ page, request }) => {
    const fiche = await cas(request, 'plein');
    const attendue = fiche.heure!.replace(/^0?(\d+):/, '$1 h ');
    const date = page.locator('.c-tournament-header__fait', { has: page.locator('time') }).locator('dd');

    await page.goto(`/tournois/${fiche.slug}`);
    expect((await date.innerText()).replace(/\s+/g, ' ')).toContain(attendue);
    const jour = await date.locator('time').first().getAttribute('datetime');
    expect((await evenement(page)).startDate).toBe(`${jour}T${fiche.heure}:00+01:00`);
    await page.goto(`/en/tournois/${fiche.slug}`);
    expect((await date.innerText()).replace(/\s+/g, ' ')).toContain(`${attendue} Benin time`);
  });
});

test('l’agenda répond en text/calendar ; ni lien ni fichier pour un tournoi terminé ou annulé', async ({
  page,
  request,
}) => {
  const { slug } = await cas(request, 'plein');
  await page.goto(`/en/tournois/${slug}`);

  const reponse = await request.get((await agenda(page).getAttribute('href'))!);
  expect(reponse.status()).toBe(200);
  expect(reponse.headers()['content-type']).toContain('text/calendar');
  expect(await reponse.text()).toContain('DTSTART');

  for (const nom of ['termine', 'annule'] as const) {
    const passee = await cas(request, nom);
    await page.goto(`/tournois/${passee.slug}`);
    await expect(page.locator('h1')).toHaveText(passee.nom);
    await expect(agenda(page)).toHaveCount(0);
    expect((await request.get(`/api/v1/tournois/${passee.slug}/agenda.ics`)).status(), nom).toBe(404);
  }
});

test('un tournoi annulé reste publié et le dit', async ({ page, request }) => {
  const { slug } = await cas(request, 'annule');

  expect((await page.goto(`/tournois/${slug}`))?.status()).toBe(200);
  await expect(page.locator('.c-tournament-header .c-status')).toHaveText('Annulé');
  await expect(page.locator('.c-tournament-header__annulation')).not.toBeEmpty();
  expect((await evenement(page)).eventStatus).toBe('https://schema.org/EventCancelled');
});

test('l’événement structuré : en ligne, et sans aucun participant', async ({ page, request }) => {
  const enLigne = await cas(request, 'teams');
  await page.goto(`/tournois/${enLigne.slug}`);
  const virtuel = await evenement(page);
  expect(virtuel.location).toEqual({ '@type': 'VirtualLocation', url: virtuel.url });

  for (const nom of ['plein', 'teams', 'multi'] as const) {
    const { slug } = await cas(request, nom);
    const liste = await page1(request, slug);
    const nommes = [...liste.joueurs.flatMap((j) => [j.pseudo, j.nom]), ...liste.teams.map((t) => t.nom)];
    expect(nommes.length, nom).toBeGreaterThan(0);
    await page.goto(`/tournois/${slug}`);
    const ecrit = JSON.stringify(await evenement(page));
    for (const participant of nommes.filter(Boolean)) expect(ecrit, nom).not.toContain(participant);
  }
});

// Le HTML entier, données de React comprises : la preuve que rien ne nomme ni ne situe un non affichable
test('aucune page ni agenda ne nomme un mineur ou un joueur masqué', async ({ request }, info) => {
  test.skip(info.project.name !== '375', 'Réponses du serveur, sans affichage : une largeur suffit');
  test.setTimeout(300_000);
  // Le contrôle sait échouer : chacun des six, par son adresse seule, puis par son nom
  for (const { pseudo, slug } of NON_AFFICHABLES) {
    expect(fuites(`<a href="/en/joueurs/${slug}">`)).toEqual([`/joueurs/${slug}`]);
    expect(fuites(`<p>${pseudo}</p>`)).toEqual([pseudo]);
  }
  // La liste suit la démonstration : la forme des adresses est celle de l'API (un affichable au souligné répond),
  // aucun des six n'est montré, et le tournoi Jeunes compte les cinq mineurs sans en montrer un
  expect((await request.get('/api/v1/joueurs/coffi_fc')).status()).toBe(200);
  for (const { slug } of NON_AFFICHABLES) {
    expect((await request.get(`/api/v1/joueurs/${slug}`)).status(), slug).toBe(404);
  }
  const jeunes = await cas(request, 'jeunes');
  expect(jeunes.inscrits).toBe(MINEURS.length);
  expect((await page1(request, jeunes.slug)).non_affiches).toBe(MINEURS.length);
  const controler = async (adresse: string) => {
    const reponse = await request.get(adresse, { timeout: 60_000 });
    expect(reponse.status(), adresse).toBe(200);
    const corps = await reponse.text();
    expect(fuites(corps), adresse).toEqual([]);
  };
  let pages = 0;

  for (const fiche of await fiches(request)) {
    for (const prefixe of ['', '/en']) {
      const racine = `${prefixe}/tournois/${fiche.slug}`;
      await controler(racine);
      if (fiche.inscrits === 0) continue;
      for (const jeu of fiche.jeux) {
        const { total, par_page } = await page1(request, fiche.slug, `?jeu=${jeu.slug}`);
        for (let n = 1; n <= Math.max(1, Math.ceil(total / par_page)); n += 1) {
          await controler(`${racine}/participants?jeu=${jeu.slug}&page=${n}`);
          pages += 1;
        }
      }
    }
    if (fiche.statut === 'a-venir' || fiche.statut === 'en-cours') {
      await controler(`/api/v1/tournois/${fiche.slug}/agenda.ics`);
    }
  }
  expect(pages).toBeGreaterThan(20);
});

test('tournoi Jeunes : les inscrits comptés, personne nommé', async ({ page, request }) => {
  const { slug, inscrits } = await cas(request, 'jeunes');

  for (const [prefixe, phrase] of [
    ['', `${inscrits} inscrits, tous non affichés`],
    ['/en', `${inscrits} registered, none of them shown`],
  ]) {
    await page.goto(`${prefixe}/tournois/${slug}/participants`);
    expect(await texte(page, '.c-participant-list__masques')).toBe(phrase);
    await expect(cartes(page)).toHaveCount(0);
    await expect(page.locator('main :is(a[href*="/joueurs/"], a[href*="/teams/"], .c-pagination)')).toHaveCount(0);
  }
});

test('« Partager » : le lien du tournoi, son invitation et son QR', async ({ page, request }, info) => {
  const { slug, lien } = await cas(request, 'plein');
  await page.goto(`/tournois/${slug}`);
  await attendreHydratation(partager(page));
  await partager(page).click();

  await expect(page.locator('dialog[open] .c-share-panel__champ')).toHaveValue(new RegExp(`/t/${lien.code}$`));
  await expect(page.locator('dialog[open] .c-qr')).toBeVisible();
  await page.screenshot({
    path: `resultats/captures/tournoi-panneau-${info.project.name}.png`,
    style: 'nextjs-portal { display: none }',
  });
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);

  const redirection = await request.get(`/t/${lien.code}`, { maxRedirects: 0 });
  expect(redirection.status()).toBe(302);
  expect(redirection.headers().location).toMatch(new RegExp(`/tournois/${slug}$`));
  await page.goto(`/qr/t/${lien.code}`);
  await expect(page.getByText('Scannez pour voir le tournoi')).toBeVisible();
  await page.screenshot({
    path: `resultats/captures/tournoi-plein-ecran-${info.project.name}.png`,
    fullPage: true,
    style: 'nextjs-portal { display: none }',
  });
});

test('de l’onglet à la page 2 : les nombres sont ceux de l’API', async ({ page, request }) => {
  const { slug } = await cas(request, 'plein');
  const lue = await page1(request, slug);
  await page.goto(`/tournois/${slug}`);
  // Un clic pendant que React reprend la page se perd
  await attendreHydratation(onglet(page, 1));
  await onglet(page, 1).click();

  await expect(page).toHaveURL(new RegExp(`/tournois/${slug}/participants$`));
  // Une seconde page existe, et elle n'est pas vide
  expect(lue.total).toBeGreaterThan(lue.par_page);
  await expect(cartes(page)).toHaveCount(lue.par_page);
  expect(await texte(page, '.c-pagination__resume')).toContain(`sur ${lue.total} participants`);
  expect(await texte(page, '.c-participant-list__masques')).toBe(
    `${lue.base} inscrits, dont ${lue.non_affiches} non affichés`,
  );
  const suivante = page.locator('.c-pagination__liste a[aria-label="Page suivante"]');
  await suivante.focus();
  await expect(suivante).toBeFocused();
  // La réponse du serveur peut dépasser les 5 s d'une assertion : attendre la navigation elle-même, puis lire l'adresse
  await Promise.all([page.waitForURL(/\?page=2$/), page.keyboard.press('Enter')]);
  await expect(page).toHaveURL(/\/participants\?page=2$/);
  await expect(cartes(page)).toHaveCount(Math.min(lue.par_page, lue.total - lue.par_page));
});

test('le filtre par jeu change la liste, au clavier aussi', async ({ page, request }, info) => {
  const { slug, jeux } = await cas(request, 'multi');
  const second = jeux[1]!;
  await page.goto(`/tournois/${slug}/participants`);
  const puces = page.locator('.p-tournoi__jeu');

  await expect(puces.first()).toHaveAttribute('aria-current', 'true');
  await puces.nth(1).focus();
  await capturer(page, info, 'filtre-focus');
  await Promise.all([page.waitForURL(new RegExp(`\\?jeu=${second.slug}$`)), page.keyboard.press('Enter')]);
  await expect(puces.nth(1)).toHaveAttribute('aria-current', 'true');
  await expect(cartes(page)).toHaveCount((await page1(request, slug, `?jeu=${second.slug}`)).total);
  await onglet(page, 0).focus();
  await Promise.all([page.waitForURL(new RegExp(`/tournois/${slug}$`)), page.keyboard.press('Enter')]);
});

test('teams : ni joueur ni nombre dans les participants', async ({ page, request }) => {
  for (const nom of ['teams', 'termine'] as const) {
    const { slug } = await cas(request, nom);
    await page.goto(`/tournois/${slug}/participants`);

    await expect(cartes(page).first()).toBeVisible();
    await expect(page.locator('.p-tournoi__participants a[href^="/joueurs/"]')).toHaveCount(0);
    expect(await texte(page, '.p-tournoi__participants')).not.toMatch(/\d+ (joueurs?|alignés?|titulaires?)/i);
  }
});

// Démonstration (apps/api/apps/inscriptions/demo.py) : trois teams inscrites, dont ABM n'a qu'un membre affichable
const LIGUE = 'ligue-du-littoral-ea-fc-j6';
const MEMBRES_DE_LA_LIGUE = ['Akpovi', 'Maxi10', 'Dossou_FC', 'Tchokpon', 'Codjo', 'Coffi_FC', 'Sans_Age'];

test('le recoupement des pages ne dit rien de la composition des teams', async ({ request }, info) => {
  test.skip(info.project.name !== '375', 'Réponses du serveur, sans affichage : une largeur suffit');
  test.setTimeout(300_000);
  // Le statut d'abord : une page en erreur ne citerait rien
  const html = async (adresse: string, statut = 200) => {
    const reponse = await request.get(adresse);
    expect(reponse.status(), adresse).toBe(statut);
    return reponse.text();
  };

  for (const [prefixe, phrase] of [
    ['', '3\u00a0teams inscrites, dont 1\u00a0non affichée'],
    ['/en', '3\u00a0teams registered, 1\u00a0not shown'],
  ] as const) {
    const lien = `href="${prefixe}/tournois/${LIGUE}`;
    const participants = await html(`${prefixe}/tournois/${LIGUE}/participants`);
    expect(participants).toContain(phrase);
    expect(participants).toContain('Cotonou Titans');
    for (const corps of [participants, await html(`${prefixe}/tournois/${LIGUE}`)]) {
      for (const pseudo of MEMBRES_DE_LA_LIGUE) expect(corps, pseudo).not.toContain(pseudo);
      expect(corps).not.toContain('Abomey Royals');
    }

    for (const pseudo of MEMBRES_DE_LA_LIGUE) {
      // Un joueur retenu n'a ni fiche ni page
      const statut = MINEURS.some((mineur) => mineur.pseudo === pseudo) ? 404 : 200;
      for (const suite of ['', '/tournois']) {
        const adresse = `${prefixe}/joueurs/${pseudo.toLowerCase()}${suite}`;
        expect(await html(adresse, statut), adresse).not.toContain(LIGUE);
      }
    }
    for (const [team, montree] of [
      ['cotonou-titans', true],
      ['ouidah-legacy', true],
      ['abomey-royals', false],
    ] as const) {
      for (const suite of ['', '/tournois']) {
        const adresse = `${prefixe}/teams/${team}${suite}`;
        const reponse = await request.get(adresse);
        expect(reponse.status(), adresse).toBe(200);
        expect((await reponse.text()).includes(lien), adresse).toBe(montree);
      }
    }
  }
});

test('brouillon, adresse inconnue, tournoi sans inscrit : 404 là où il n’y a rien', async ({ page, request }) => {
  for (const adresse of [
    `/tournois/${BROUILLON.slug}`,
    `/en/tournois/${BROUILLON.slug}`,
    `/tournois/${BROUILLON.slug}/participants`,
    `/api/v1/tournois/${BROUILLON.slug}/agenda.ics`,
    '/tournois/inconnu',
    '/tournois/inconnu/participants',
  ]) {
    const reponse = await request.get(adresse);
    expect(reponse.status(), adresse).toBe(404);
    expect(await reponse.text(), adresse).not.toContain(BROUILLON.nom);
  }

  const { slug } = await cas(request, 'sansInscrit');
  await page.goto(`/tournois/${slug}`);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.c-tabs')).toHaveCount(0);
  for (const adresse of [`/tournois/${slug}/participants`, `/en/tournois/${slug}/participants`]) {
    expect((await request.get(adresse)).status(), adresse).toBe(404);
    expect((await request.post(adresse)).status(), `POST ${adresse}`).toBe(404);
  }
});

test('aucun lien mort, annuaire des tournois compris', async ({ page, request }, info) => {
  test.skip(info.project.name !== '375', 'Les liens ne dépendent pas de la largeur');
  // Des dizaines de pages à compiler par le serveur de développement
  test.setTimeout(300_000);
  const adresses = new Set<string>();
  for (const [nom, suite] of [
    ['plein', ''],
    ['plein', '/participants'],
    ['teams', '/participants'],
    ['termine', ''],
    ['annule', ''],
  ] as const) {
    const { slug } = await cas(request, nom);
    await page.goto(`/tournois/${slug}${suite}`);
    for (const lien of await page.locator('main a[href^="/"]').all()) adresses.add((await lien.getAttribute('href'))!);
  }

  expect([...adresses]).toContain('/tournois');
  expect(adresses.size).toBeGreaterThan(10);
  for (const adresse of adresses) {
    expect((await request.get(adresse, { timeout: 60_000 })).status(), adresse).toBeLessThan(400);
  }
});

test('des noms très longs, sans espace, n’élargissent pas les pages', async ({ page, request }, info) => {
  const { slug } = await cas(request, 'multi');
  const long = 'W'.repeat(80);

  for (const [suite, selecteurs] of [
    ['', '.c-tournament-header__titre, .c-breadcrumb__texte[aria-current], .p-tournoi__nom a, .p-tournoi__nom'],
    ['/participants', '.p-tournoi__jeu, .c-participant-list__nom > *'],
  ] as const) {
    await page.goto(`/tournois/${slug}${suite}`);
    await attendreHydratation(partager(page));
    await page.locator(selecteurs).evaluateAll((elements, nom) => {
      for (const element of elements) element.textContent = nom;
    }, long);

    expect(await debordement(page), suite).toBe(0);
    await capturer(page, info, `long${suite.replace('/', '-')}`);
  }
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('contenu, onglets, filtre, pages et agenda ; « Partager » mène au plein écran', async ({ page, request }) => {
    test.slow();
    const fiche = await cas(request, 'plein');
    const multi = await cas(request, 'multi');

    await page.goto(`/tournois/${fiche.slug}`);
    await expect(page.locator('h1')).toHaveText(fiche.nom);
    await expect(titresDesBlocs(page)).toHaveText([...LANGUES[0].blocs]);
    await expect(agenda(page)).toBeVisible();
    await onglet(page, 1).click();
    await expect(cartes(page)).toHaveCount(48);
    await page.locator('.c-pagination__liste a[aria-label="Page suivante"]').click();
    await expect(page).toHaveURL(/\?page=2$/);
    await expect(cartes(page).first()).toBeVisible();

    await page.goto(`/tournois/${multi.slug}/participants`);
    await page.locator('.p-tournoi__jeu').nth(1).click();
    await expect(page).toHaveURL(new RegExp(`\\?jeu=${multi.jeux[1]!.slug}$`));
    await expect(cartes(page).first()).toBeVisible();

    await partager(page).click();
    await expect(page).toHaveURL(new RegExp(`/qr/t/${multi.lien.code}$`));
  });
});
