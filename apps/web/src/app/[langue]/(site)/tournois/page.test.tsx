import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { AnnuaireTournois, LigneTournoi } from '@/api/tournois';
import type { Parametres } from '@/composants/FilterChips/adresse';
import { PAGES } from '@/config/navigation';
import PageTournois, { generateMetadata } from './page';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

let serveur: Server;
let demandes: string[];
let reponse: RequestListener;

const ligneTournoi = (slug: string, nom: string, autres: Partial<LigneTournoi> = {}): LigneTournoi => ({
  slug,
  nom,
  langue: 'fr',
  debut: '2099-10-10',
  fin: '2099-10-12',
  statut: 'a-venir',
  label: 'communautaire',
  categorie: 'open',
  jeux: [{ slug: 'jeu-a', nom: 'Jeu A', code: 'JA' }],
  format: null,
  en_ligne: false,
  lieu: 'Salle fictive',
  departement: { cle: 'littoral', nom: 'Littoral' },
  inscrits: 3,
  places: null,
  ouverture: null,
  ...autres,
});

const FILTRES: AnnuaireTournois['filtres'] = {
  jeux: [
    { slug: 'jeu-a', nom: 'Jeu A', code: 'JA' },
    { slug: 'jeu-b', nom: 'Jeu B', code: 'JB' },
  ],
  departements: [{ cle: 'littoral', nom: 'Littoral' }],
  lieu: null,
  communaute: null,
};

const annuaire = (autres: Partial<AnnuaireTournois> = {}): AnnuaireTournois => ({
  base: 9,
  total: 2,
  page: 1,
  par_page: 20,
  tournois: [ligneTournoi('open-un', 'Open un'), ligneTournoi('open-deux', 'Open deux')],
  filtres: FILTRES,
  ...autres,
});

const servir = (autres: Partial<AnnuaireTournois> = {}) => {
  reponse = (_, sortie) =>
    sortie.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(annuaire(autres)));
};
const panne = () => {
  reponse = (_, sortie) => sortie.writeHead(500).end();
};

const DISPONIBLES = { tournois: PAGES.tournois.disponible, calendrier: PAGES.calendrier.disponible };

beforeEach(async () => {
  demandes = [];
  servir();
  PAGES.tournois.disponible = false;
  PAGES.calendrier.disponible = false;
  serveur = createServer((requete, sortie) => {
    demandes.push(requete.url!);
    reponse(requete, sortie);
  });
  await new Promise<void>((pret) => serveur.listen(0, '127.0.0.1', pret));
  vi.stubEnv('API_URL', `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  PAGES.tournois.disponible = DISPONIBLES.tournois;
  PAGES.calendrier.disponible = DISPONIBLES.calendrier;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const proprietes = (parametres: Parametres = {}, langue = 'fr') => ({
  params: Promise.resolve({ langue }),
  searchParams: Promise.resolve(parametres),
});
const rendre = async (parametres: Parametres = {}, langue = 'fr') =>
  renderToStaticMarkup(await PageTournois(proprietes(parametres, langue)))
    .replaceAll('&amp;', '&')
    .replaceAll('&#x27;', '’');

const liens = (html: string) => [...html.matchAll(/ href="([^"]*)"/g)].map(([, href]) => href!);
const demande = (rang = 0) => new URL(demandes[rang]!, 'http://api').searchParams;
const total = (html: string) => /<p class="p-tournois__total">(.*?)<\/p>/.exec(html)?.[1];
const statut = (html: string) => /<p class="u-sr-only" role="status">(.*?)<\/p>/.exec(html)?.[1];
const caches = (html: string) =>
  [...html.matchAll(/<input type="hidden" name="([^"]*)" value="([^"]*)"\/>/g)].map(
    ([, nom, valeur]) => `${nom}=${valeur}`,
  );
const puces = (html: string) =>
  [
    ...html.matchAll(
      /<a class="c-filter-chips__lien" href="([^"]*)"><span class="c-filter-chips__(puce|tout)">(.*?)<\/a>/g,
    ),
  ].map(([, href, , contenu]) => [
    contenu!
      .replace(/<span[^>]*>[^<]*<\/span>/g, '')
      .replace(/<[^>]*>/g, '')
      .trim(),
    href,
  ]);
const titreVide = (html: string) => /<h2 class="c-empty-state__titre">(.*?)<\/h2>/.exec(html)?.[1];
const robots = async (parametres: Parametres) => (await generateMetadata(proprietes(parametres))).robots;

test.each([
  ['fr', '/', 'Accueil', 'Tournois', '2\u00a0tournois'],
  ['en', '/en', 'Home', 'Tournaments', '2\u00a0tournaments'],
])('en %s : un titre, le fil, le total et la demande de l’annuaire nu', async (langue, racine, accueil, titre, n) => {
  const html = await rendre({}, langue);

  expect(html.match(/<h1[^>]*>.*?<\/h1>/g)).toEqual([`<h1 class="p-tournois__titre">${titre}</h1>`]);
  expect(html).toContain('<main class="p-tournois">');
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${racine}">${accueil}</a>`);
  expect(html).toContain(`<span class="c-breadcrumb__texte" aria-current="page">${titre}</span>`);
  expect(total(html)).toBe(n);
  expect(statut(html)).toBe('');
  expect(demandes).toEqual([`/api/v1/tournois?langue=${langue}`]);
  expect(html).toContain('Open deux');
});

test('un seul tournoi s’accorde au singulier', async () => {
  servir({ total: 1, tournois: [ligneTournoi('open-un', 'Open un')] });

  expect(total(await rendre())).toBe('1\u00a0tournoi');
});

test('les listes proposent les quatre statuts et « En ligne » en tête des départements', async () => {
  const html = await rendre();
  const liste = (nom: string) =>
    [...(new RegExp(`name="${nom}".*?</select>`).exec(html)?.[0] ?? '').matchAll(/<option value="([^"]*)"/g)].map(
      ([, valeur]) => valeur,
    );

  expect([...html.matchAll(/<select[^>]*name="([^"]*)"/g)].map(([, nom]) => nom)).toEqual([
    'statut',
    'label',
    'categorie',
    'departement',
    'periode',
  ]);
  expect(liste('statut')).toEqual(['', 'a-venir', 'en-cours', 'termine', 'annule']);
  expect(liste('label')).toEqual(['', 'officiel', 'communautaire']);
  expect(liste('departement')).toEqual(['', 'en-ligne', 'littoral']);
  expect(html).not.toContain('inscriptions-ouvertes');
});

test('« En ligne » déjà proposé ne se répète pas', async () => {
  servir({ filtres: { ...FILTRES, departements: [{ cle: 'en-ligne', nom: 'En ligne' }] } });

  expect((await rendre()).match(/<option value="en-ligne"/g)).toHaveLength(1);
});

test('sans jeu proposé, aucune puce de jeu', async () => {
  servir({ filtres: { ...FILTRES, jeux: [] } });

  expect(await rendre()).not.toContain('c-game-filter');
});

test('deux jeux : demande répétée, deux puces, et les deux survivent à tout', async () => {
  servir({ total: 45 });
  const html = await rendre({ jeu: ['jeu-a', 'jeu-b'] });

  expect(demande().getAll('jeu')).toEqual(['jeu-a', 'jeu-b']);
  expect(puces(html)).toEqual([
    ['Jeu A', '/tournois?jeu=jeu-b'],
    ['Jeu B', '/tournois?jeu=jeu-a'],
    ['Tout effacer', '/tournois'],
  ]);
  // La recherche, puis le formulaire des listes
  expect(caches(html)).toEqual(['jeu=jeu-a', 'jeu=jeu-b', 'jeu=jeu-a', 'jeu=jeu-b']);
  expect(liens(html)).toContain('/tournois?jeu=jeu-a&jeu=jeu-b&tri=nom&sens=asc');
  expect(liens(html)).toContain('/tournois?jeu=jeu-a&jeu=jeu-b&page=2');
});

test('un lieu et une communauté reconnus ont leur puce et restent', async () => {
  servir({ filtres: { ...FILTRES, lieu: { slug: 'x', nom: 'Salle X' }, communaute: { slug: 'y', nom: 'Club Y' } } });
  const html = await rendre({ lieu: 'x', communaute: 'y' });

  expect(puces(html)).toEqual([
    ['Salle X', '/tournois?communaute=y'],
    ['Club Y', '/tournois?lieu=x'],
    ['Tout effacer', '/tournois'],
  ]);
  expect(caches(html)).toEqual(['lieu=x', 'communaute=y', 'lieu=x', 'communaute=y']);
});

test('un lieu et une communauté inconnus ne laissent aucune trace', async () => {
  const html = await rendre({ lieu: 'x', communaute: 'y' });

  expect(puces(html)).toEqual([]);
  expect(liens(html).filter((href) => /lieu=|communaute=/.test(href))).toEqual([]);
  expect(await robots({ lieu: 'x', communaute: 'y' })).toBeUndefined();
});

test('des valeurs inconnues : le total sans filtre et aucune puce', async () => {
  const parametres = {
    jeu: 'zz',
    statut: 'brouillon',
    departement: 'inconnu',
    periode: '1',
    tri: 'x',
    page: 'abc',
  };
  const html = await rendre(parametres);

  expect(total(html)).toBe('2\u00a0tournois');
  expect(statut(html)).toBe('');
  expect(puces(html)).toEqual([]);
  expect(liens(html).filter((href) => /zz|inconnu|brouillon/.test(href))).toEqual([]);
});

const CUMUL = {
  q: 'open',
  jeu: 'jeu-a',
  statut: 'termine',
  label: 'officiel',
  categorie: 'jeunes',
  departement: 'en-ligne',
  periode: 'saison',
};

test('filtres cumulés : les puces dans l’ordre, et « Tout effacer » ne laisse que le tri', async () => {
  const html = await rendre({ ...CUMUL, tri: 'nom' });

  expect(puces(html).map(([libelle]) => libelle)).toEqual([
    '«\u00a0open\u00a0»',
    'Jeu A',
    'Terminé',
    'Officiel FBSE',
    'Jeunes',
    'En ligne',
    'Saison en cours',
    'Tout effacer',
  ]);
  expect(puces(html).at(-1)![1]).toBe('/tournois?tri=nom');
  expect(total(html)).toBe('2\u00a0résultats');
  expect(statut(html)).toBe('2\u00a0résultats');
});

test('un département proposé est nommé dans sa puce', async () => {
  expect(puces(await rendre({ departement: 'littoral' }))[0]![0]).toBe('Littoral');
});

test.each([
  [undefined, 'Date', null],
  ['participants', 'Participants', 'desc'],
  ['nom', 'Nom', 'asc'],
])('tri %s : « %s » est marqué', async (tri, libelle, sens) => {
  const html = await rendre(tri ? { tri } : {});

  expect(demande().get('tri')).toBe(tri ?? null);
  expect(demande().get('sens')).toBe(sens);
  expect(/aria-current="true">([^<]*)<\/a>/.exec(html)?.[1]).toBe(libelle);
});

test('une page hors bornes : aucun lien ne la reprend', async () => {
  servir({ total: 25, page: 2 });
  const html = await rendre({ page: '999' });

  expect(demande().get('page')).toBe('999');
  expect(liens(html).filter((href) => href.includes('page=999'))).toEqual([]);
  expect(html).toContain('21–25 sur 25 tournois');
});

test('base vide : le titre et l’état vide, sans filtre, quels que soient les paramètres', async () => {
  servir({ base: 0, total: 0, tournois: [] });
  const html = await rendre({ jeu: 'jeu-a', q: 'x' });

  expect(titreVide(html)).toBe('Aucun tournoi pour le moment');
  expect(html).not.toMatch(/c-directory-filters|c-filter-chips|c-game-filter|c-pagination|p-tournois__total/);
  expect(statut(html)).toBe('');
});

test('rien à venir : les filtres et le chemin vers les terminés', async () => {
  servir({ total: 0, tournois: [] });
  const html = await rendre({ tri: 'nom' });

  expect(titreVide(html)).toBe('Aucun tournoi en cours ni à venir');
  expect(liens(html)).toContain('/tournois?statut=termine');
  expect(html).toContain('Voir les tournois terminés');
  expect(html).toContain('c-directory-filters');
  expect(html).not.toMatch(/c-tournament-directory|c-pagination/);
});

test('rien ne correspond : filtres, jeux, puces et « Effacer les filtres »', async () => {
  servir({ total: 0, tournois: [] });
  const html = await rendre({ jeu: 'jeu-a' }, 'en');

  expect(titreVide(html)).toBe('No tournament matches these filters');
  expect(html).toContain('Clear filters');
  expect(html).toContain('c-game-filter');
  expect(puces(html)).toHaveLength(2);
  expect(liens(html)).toContain('/en/tournois');
  expect(html).not.toMatch(/c-tournament-directory|c-pagination/);
});

test('une recherche sans résultat la cite', async () => {
  servir({ total: 0, tournois: [] });

  expect(titreVide(await rendre({ q: 'zzzz' }))).toBe('Aucun tournoi trouvé pour «\u00a0zzzz\u00a0»');
});

test('panne : ni liste ni état vide, « Réessayer » garde les critères', async () => {
  panne();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const html = await rendre({ jeu: ['jeu-a', 'jeu-b'], tri: 'nom' });

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect(html).toContain('Annuaire indisponible');
  expect(liens(html)).toContain('/tournois?jeu=jeu-a&jeu=jeu-b&tri=nom');
  expect(html).not.toMatch(/c-empty-state|c-directory-filters|p-tournois__total/);
});

test('registre fermé : aucun lien vers une fiche ni vers le calendrier', async () => {
  expect(liens(await rendre()).filter((href) => /\/tournois\/|calendrier/.test(href))).toEqual([]);
});

test('registre ouvert : les lignes mènent aux fiches, dans la langue', async () => {
  PAGES.tournois.disponible = true;

  expect(liens(await rendre())).toContain('/tournois/open-un');
  expect(liens(await rendre({}, 'en'))).toContain('/en/tournois/open-un');
});

test.each([
  ['fr', 'Tournois', '/tournois'],
  ['en', 'Tournaments', '/en/tournois'],
])('métadonnées en %s : l’annuaire nu s’indexe sans rien demander', async (langue, titre, chemin) => {
  const meta = await generateMetadata(proprietes({}, langue));

  expect(meta.title).toBe(titre);
  expect(meta.robots).toBeUndefined();
  expect(meta.alternates?.canonical).toBe(`https://fbse.bj${chemin}`);
  expect(JSON.stringify(meta.openGraph?.images)).toContain('/partage/defaut.jpg');
  expect(demandes).toEqual([]);
});

test.each<[Parametres]>([[{ page: '2' }], [{ tri: 'nom' }], [{ statut: 'zz' }]])('%o reste indexée', async (p) => {
  servir({ total: 45, page: p.page ? 2 : 1 });

  expect(await robots(p)).toBeUndefined();
});

test('le canonique d’une page indexée ne garde que le tri et la page', async () => {
  servir({ total: 45, page: 2 });
  const meta = await generateMetadata(proprietes({ tri: 'nom', page: '2', jeu: 'zz' }));

  expect(meta.alternates?.canonical).toBe('https://fbse.bj/tournois?tri=nom&page=2');
});

test.each<[string, string]>([
  ['q', 'x'],
  ['jeu', 'jeu-a'],
  ['statut', 'annule'],
  ['label', 'officiel'],
  ['categorie', 'open'],
  ['departement', 'littoral'],
  ['periode', '3-mois'],
  ['lieu', 'x'],
  ['communaute', 'y'],
])('le filtre « %s » retire la page de l’index', async (nom, valeur) => {
  servir({ filtres: { ...FILTRES, lieu: { slug: 'x', nom: 'X' }, communaute: { slug: 'y', nom: 'Y' } } });

  expect(await robots({ [nom]: valeur })).toEqual({ index: false, follow: false });
});

test('le canonique d’une page filtrée répète les jeux', async () => {
  const meta = await generateMetadata(proprietes({ jeu: ['jeu-a', 'jeu-b', 'zz'] }));

  expect(meta.alternates?.canonical).toBe('https://fbse.bj/tournois?jeu=jeu-a&jeu=jeu-b');
});

test('en panne, les critères bien formés comptent comme appliqués', async () => {
  panne();
  vi.spyOn(console, 'error').mockImplementation(() => {});

  expect(await robots({ jeu: 'zz' })).toEqual({ index: false, follow: false });
});

test('langue inconnue : 404', async () => {
  await expect(generateMetadata(proprietes({}, 'xx'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(PageTournois(proprietes({}, 'xx'))).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each([
  ['fr', '/tournois', '/calendrier'],
  ['en', '/en/tournois', '/en/calendrier'],
])('en %s, la bascule est présente et ne garde que les filtres appliqués', async (langue, liste, calendrier) => {
  PAGES.tournois.disponible = true;
  PAGES.calendrier.disponible = true;
  const bascule = (html: string) => liens(/<nav class="c-tournament-view-switch".*?<\/nav>/.exec(html)?.[0] ?? '');

  expect(bascule(await rendre({}, langue))).toEqual([liste, calendrier]);
  const filtree = await rendre({ jeu: 'jeu-a', departement: 'littoral', statut: 'termine' }, langue);
  expect(bascule(filtree)).toEqual([liste, calendrier].map((a) => `${a}?jeu=jeu-a&departement=littoral`));
  expect(bascule(await rendre({ jeu: 'inconnu', departement: 'nulle-part' }, langue))).toEqual([liste, calendrier]);
});
