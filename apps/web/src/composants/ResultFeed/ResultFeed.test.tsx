import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import type { Camp, FilResultats, PlaceFinale } from '@/api/resultats';
import { ResultFeed } from './ResultFeed';

type Ligne = FilResultats['lignes'][number];

afterEach(() => {
  vi.unstubAllEnvs();
});

const connu = (nom: string, genre: 'joueur' | 'team' = 'joueur'): Camp => ({
  genre,
  slug: nom.toLowerCase(),
  nom,
  nom_civil: 'Nom Civil',
  tag: '',
  image: null,
  tete: null,
  departement: null,
  team: null,
});
const MASQUE: Camp = { genre: 'masque' };
const place = (de: number, a: number, camp: Camp): PlaceFinale => ({ de, a, camp });
const PODIUM = [place(1, 1, connu('Kpakpato')), place(2, 2, connu('Sèna')), place(3, 3, connu('Ayaba'))];

function ligne({
  slug = 'open',
  jeu = 'tekken',
  podium = PODIUM,
  participants = 64,
  ...autres
}: Partial<Ligne['tournoi']> & { jeu?: string; podium?: PlaceFinale[]; participants?: number } = {}): Ligne {
  const cite = { slug: jeu, nom: `Jeu ${jeu}`, code: jeu.slice(0, 3).toUpperCase() };
  // Variable non annotée : « phases » s'ajoute à LigneTournoi avec un autre lot, les deux formes compilent
  const tournoi = {
    slug,
    nom: `Tournoi ${slug}`,
    langue: 'fr' as const,
    debut: '2099-10-04',
    fin: '2099-10-04',
    statut: 'termine' as const,
    label: 'officiel' as const,
    categorie: 'open' as const,
    jeux: [cite],
    format: { participants: 'joueurs' as const, titulaires: null },
    en_ligne: false,
    lieu: 'Palais des Sports, Cotonou',
    departement: null,
    inscrits: 64,
    places: null,
    ouverture: null,
    phases: [] as ('poules' | 'championnat' | 'simple' | 'double')[],
    ...autres,
  };
  return { tournoi, jeu: cite, participants, podium };
}

const adresse = (slug: string): string | undefined => `/tournois/${slug}`;
const adresseCamp = (camp: Camp) => ('slug' in camp ? `/joueurs/${camp.slug}` : undefined);

type Options = Partial<Parameters<typeof ResultFeed>[0]>;
const rendre = (lignes: Ligne[], options: Options = {}) =>
  renderToStaticMarkup(
    <ResultFeed lignes={lignes} langue="fr" adresse={adresse} adresseCamp={adresseCamp} {...options} />,
  );
/** Texte du document, balises retirées. */
const texte = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const totaux = (html: string) => [...html.matchAll(/c-result-feed__total">([^<]*)</g)].map(([, t]) => t);

test('sans ligne, rien n’est rendu', () => {
  expect(rendre([])).toBe('');
});

test('groupe par jour dans l’ordre reçu et compte des tournois, pas des lignes', () => {
  const html = rendre([
    ligne({ slug: 'b', jeu: 'tekken', fin: '2099-10-04' }),
    ligne({ slug: 'b', jeu: 'mlbb', fin: '2099-10-04' }),
    ligne({ slug: 'a', fin: '2099-10-03' }),
    ligne({ slug: 'c', fin: '2099-10-03' }),
  ]);

  expect([...html.matchAll(/<time dateTime="([^"]+)">([^<]+)</g)].map(([, d, t]) => [d, t])).toEqual([
    ['2099-10-04', 'Dimanche 4 octobre 2099'],
    ['2099-10-03', 'Samedi 3 octobre 2099'],
  ]);
  expect(totaux(html)).toEqual(['1\u00a0tournoi', '2\u00a0tournois']);
  expect(html.match(/<article class="c-result-feed__ligne"/g)).toHaveLength(4);
  expect(html.indexOf('Tournoi b')).toBeLessThan(html.indexOf('Tournoi a'));
});

test.each([
  [{ avant: true, apres: false }, ['1\u00a0tournoi', '1\u00a0tournoi']],
  [{ avant: false, apres: true }, ['1\u00a0tournoi', '1\u00a0tournoi']],
  [{ avant: true, apres: true }, ['1\u00a0tournoi']],
])('un jour coupé par la pagination n’a pas de décompte (%o)', (bords, attendus) => {
  const jours = ['2099-10-04', '2099-10-03', '2099-10-02'];
  const html = rendre(
    jours.map((fin) => ligne({ slug: fin, fin })),
    { bords },
  );
  const sections = html.split('<section ').slice(1);

  expect(totaux(html)).toEqual(attendus);
  expect(sections[0]!.includes('__total')).toBe(!bords.avant);
  expect(sections[2]!.includes('__total')).toBe(!bords.apres);
});

test('un seul jour coupé des deux côtés', () => {
  expect(totaux(rendre([ligne()], { bords: { avant: true, apres: true } }))).toEqual([]);
});

test.each(['Pacific/Auckland', 'America/Los_Angeles'])('les jours ne glissent pas à %s', (fuseau) => {
  vi.stubEnv('TZ', fuseau);
  const html = rendre([ligne({ slug: 'a', fin: '2027-01-01' }), ligne({ slug: 'b', fin: '2026-12-31' })], {
    langue: 'en',
  });

  expect(html).toMatch(/dateTime="2027-01-01">Friday,? 1 January 2027</);
  expect(html).toMatch(/dateTime="2026-12-31">Thursday,? 31 December 2026</);
});

test('une place partagée tient en une ligne, les noms joints', () => {
  const html = rendre([ligne({ podium: [place(3, 4, connu('Ayaba')), place(3, 4, connu('Maxi'))] })]);

  expect(html.match(/<li class="c-result-feed__place/g)).toHaveLength(1);
  expect(html).toContain(
    '<span aria-hidden="true">3e\u20134e</span><span class="u-sr-only">3e à 4e place, partagée</span>',
  );
  expect(texte(html)).toContain('Ayaba , Maxi');
});

test('au-delà de quatre noms, le reste est compté ; les places après la 3e sont absentes', () => {
  const six = ['A1', 'B2', 'C3', 'D4', 'E5', 'F6'].map((nom) => place(3, 8, connu(nom)));
  const html = rendre([ligne({ podium: [...six, place(5, 8, connu('Cinquième'))] })]);

  expect(html).toContain('>D4<');
  expect(html).not.toMatch(/E5|F6|Cinquième/);
  expect(html).toContain('+\u00a02');
});

test('la 3e place est rendue, pas la 4e, seule en double élimination', () => {
  const html = rendre([ligne({ podium: [place(3, 3, connu('Troisième')), place(4, 4, connu('Quatrième'))] })]);

  expect(html).toContain('>Troisième<');
  expect(html.match(/<li class="c-result-feed__place/g)).toHaveLength(1);
  expect(html).not.toContain('Quatrième');
});

test.each([
  [4, ['A1', 'B2', 'C3', 'D4'], []],
  [5, ['A1', 'B2', 'C3', 'D4'], ['+\u00a01']],
])('avec %i noms, quatre au plus sont écrits et le reste seul est compté', (nombre, montres, reste) => {
  const noms = ['A1', 'B2', 'C3', 'D4', 'E5'].slice(0, nombre);
  const html = rendre([ligne({ podium: noms.map((nom) => place(3, 8, connu(nom))) })]);

  expect([...html.matchAll(/c-result-feed__nom-camp">([^<]*)</g)].map(([, n]) => n)).toEqual(montres);
  expect(html.match(/\+\s\d+/g) ?? []).toEqual(reste);
});

test('chaque place a sa pastille, or, argent puis bronze, tue à la lecture', () => {
  const pastilles = rendre([ligne()]).match(/<span class="c-result-feed__pastille [^>]*>/g);

  expect(pastilles).toEqual(
    ['or', 'argent', 'bronze'].map(
      (metal) => `<span class="c-result-feed__pastille c-result-feed__pastille--${metal}" aria-hidden="true">`,
    ),
  );
});

test('le code du jeu est écrit dans sa case', () => {
  expect(rendre([ligne({ jeu: 'mlbb' })])).toContain('<span class="c-result-feed__code" aria-hidden="true">MLB</span>');
});

test('seul un vainqueur non partagé est marqué', () => {
  expect(rendre([ligne()]).match(/--vainqueur/g)).toHaveLength(1);
  expect(rendre([ligne({ podium: [place(1, 2, connu('A')), place(1, 2, connu('B'))] })])).not.toContain('--vainqueur');
});

test('sans podium affichable, pas de liste', () => {
  const html = rendre([ligne({ podium: [place(1, 1, { genre: 'exempt' }), place(5, 8, connu('Loin'))] })]);

  expect(html).not.toContain('<ol');
  expect(html).not.toContain('Loin');
});

test('une ligne est un seul lien : aucun sur les noms, dont l’adresse n’est pas demandée', () => {
  const adresses = vi.fn(adresseCamp);
  const html = rendre([ligne()], { adresseCamp: adresses });

  expect(html.match(/<a /g)).toHaveLength(1);
  expect(html).toContain('<a class="c-result-feed__lien" href="/tournois/open">Tournoi open</a>');
  expect(adresses).not.toHaveBeenCalled();
});

test('sans adresse de tournoi, aucun lien', () => {
  expect(rendre([ligne()], { adresse: () => undefined })).not.toContain('<a ');
});

test.each([
  ['fr', 'Joueur non affiché'],
  ['en', 'Player not shown'],
] as const)('en %s, des camps masqués : le texte fixe, sans identifiant', (langue, masque) => {
  const fuite = { genre: 'masque', slug: 'secret', nom: 'Secret' } as unknown as Camp;
  const html = rendre([ligne({ podium: [place(1, 2, fuite), place(1, 2, MASQUE), place(3, 3, MASQUE)] })], { langue });

  expect(
    html.split(`<span class="c-result-feed__nom-camp c-result-feed__nom-camp--masque">${masque}</span>`),
  ).toHaveLength(4);
  expect(html).not.toMatch(/secret|Secret/);
});

test.each([
  ['officiel', 'Officiel FBSE'],
  ['homologue', 'Homologué FBSE'],
  ['communautaire', 'Communautaire'],
] as const)('le label %s est écrit', (label, attendu) => {
  expect(rendre([ligne({ label })])).toContain(`<span>${attendu}</span>`);
});

test('le lieu, ou « En ligne » ; le jeu lu, et montré quand le tournoi en a plusieurs', () => {
  const cite = { slug: 'x', nom: 'X', code: 'X' };

  expect(rendre([ligne()])).toContain('<span>Palais des Sports, Cotonou</span>');
  expect(rendre([ligne()])).toContain('<span class="u-sr-only">Jeu tekken</span>');
  expect(rendre([ligne({ jeux: [cite, cite] })])).toContain('<span>Jeu tekken</span>');
  expect(rendre([ligne({ en_ligne: true, lieu: '' })])).toContain('<span>En ligne</span>');
});

test.each([
  ['le format du tournoi', { format: { participants: 'teams' as const, titulaires: 5 } }, '64\u00a0teams'],
  ['une team au podium', { format: null, podium: [place(1, 1, connu('Lions', 'team'))] }, '64\u00a0teams'],
  ['un joueur au podium', { format: null }, '64\u00a0joueurs'],
  ['rien', { format: null, podium: [place(1, 1, MASQUE)] }, '64\u00a0participants'],
])('les inscrits sont nommés d’après %s', (_, autres, attendu) => {
  expect(rendre([ligne(autres)])).toContain(`<span>${attendu}</span>`);
});

test('le nombre d’inscrits est formaté dans la langue', () => {
  expect(rendre([ligne({ participants: 1280 })], { langue: 'en' })).toContain('<span>1,280\u00a0players</span>');
});

test('en anglais, le nom et le lieu non traduits sont marqués en français', () => {
  const html = rendre([ligne()], { langue: 'en' });

  expect(html).toContain('<a class="c-result-feed__lien" href="/tournois/open" lang="fr">');
  expect(html).toContain('<span lang="fr">Palais des Sports, Cotonou</span>');
  expect(html).toContain('aria-label="Tournament results"');
  expect(rendre([ligne({ langue: 'en' })], { langue: 'en' })).not.toContain('lang=');
  expect(rendre([ligne({ langue: 'en' })], { langue: 'en', adresse: () => undefined })).not.toContain('lang=');
});

test('l’ordre reçu n’est jamais retrié, ni les jours ni les lignes d’un même jour', () => {
  const html = rendre([
    ligne({ slug: 'z', fin: '2099-10-03' }),
    ligne({ slug: 'a', fin: '2099-10-03' }),
    ligne({ slug: 'm', fin: '2099-10-04' }),
  ]);

  expect([...html.matchAll(/<time dateTime="([^"]+)"/g)].map(([, jour]) => jour)).toEqual(['2099-10-03', '2099-10-04']);
  expect([...html.matchAll(/>Tournoi (\w)</g)].map(([, slug]) => slug)).toEqual(['z', 'a', 'm']);
});

test.each([
  ['officiel', 'FBSE official'],
  ['homologue', 'FBSE-approved'],
  ['communautaire', 'Community'],
] as const)('en anglais, le label %s, « Online » et le décompte du jour sont traduits', (label, attendu) => {
  const html = rendre([ligne({ label, en_ligne: true, lieu: '' })], { langue: 'en' });

  expect(html).toContain(`<span>${attendu}</span>`);
  expect(html).toContain('<span>Online</span>');
  expect(totaux(html)).toEqual(['1\u00a0tournament']);
});
