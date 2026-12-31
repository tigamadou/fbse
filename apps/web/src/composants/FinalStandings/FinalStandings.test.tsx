import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import type { Camp, PlaceFinale } from '@/api/resultats';
import { FinalStandings } from './FinalStandings';

const connu = (nom: string, autres: object = {}): Camp => ({
  genre: 'joueur',
  slug: nom.toLowerCase(),
  nom,
  nom_civil: 'Nom Civil',
  tag: '',
  image: null,
  tete: null,
  departement: { cle: 'littoral', nom: 'Littoral' },
  team: null,
  ...autres,
});
const place = (de: number, a: number, camp: Camp): PlaceFinale => ({ de, a, camp });
const adresse = (camp: Camp) => ('slug' in camp ? `/joueurs/${camp.slug}` : undefined);

const rendre = (places: PlaceFinale[], langue: 'fr' | 'en' = 'fr', adresseCamp = adresse) =>
  renderToStaticMarkup(<FinalStandings places={places} langue={langue} adresseCamp={adresseCamp} />);
const lignes = (html: string) => html.split('<li ').slice(1);

test('sans place affichable, rien n’est rendu', () => {
  expect(rendre([])).toBe('');
  expect(rendre([place(1, 1, { genre: 'exempt' }), place(2, 2, { genre: 'attente', issue: null, match: null })])).toBe(
    '',
  );
});

test('une élimination simple sans petite finale : chaque place écrite, dans l’ordre reçu', () => {
  const places = [
    place(1, 1, connu('Kpakpato')),
    place(2, 2, connu('Sèna')),
    ...['C', 'D'].map((nom) => place(3, 4, connu(nom))),
    ...['E', 'F', 'G', 'H'].map((nom) => place(5, 8, connu(nom))),
    place(9, 9, { genre: 'exempt' }),
  ];
  const html = rendre(places);
  const rendues = lignes(html);

  expect(html).toMatch(/^<ol class="c-final-standings" role="list" aria-label="Classement final">/);
  expect(rendues).toHaveLength(8);
  expect(rendues[0]).toContain('<span aria-hidden="true">1er</span><span class="u-sr-only">1re place</span>');
  expect(rendues[2]).toContain('>3e\u20134e</span><span class="u-sr-only">3e à 4e place, partagée</span>');
  expect(rendues[7]).toContain('>5e\u20138e</span>');
  expect(rendues.map((ligne) => /c-final-standings__medaille--(\w+)/.exec(ligne)?.[1])).toEqual([
    'or',
    'argent',
    'bronze',
    'bronze',
    undefined,
    undefined,
    undefined,
    undefined,
  ]);
});

test('seule la première place non partagée porte la marque du vainqueur', () => {
  const html = rendre([place(1, 1, connu('Kpakpato')), place(2, 2, connu('Sèna'))]);

  expect(lignes(html)[0]).toContain('c-final-standings__ligne c-final-standings__ligne--vainqueur');
  expect(html.match(/--vainqueur/g)).toHaveLength(1);
  expect(html).not.toContain('sans-vainqueur');
});

test.each([
  ['fr', 'Pas de vainqueur\u00a0: les finalistes partagent la première place.', 'Classement final'],
  ['en', 'No winner: the finalists share first place.', 'Final standings'],
] as const)('en %s, deux premiers à égalité : la raison est écrite, sans vainqueur', (langue, raison, titre) => {
  const html = rendre([place(1, 2, connu('Kpakpato')), place(1, 2, connu('Sèna'))], langue);

  expect(html).toContain(`<p class="c-final-standings__sans-vainqueur">${raison}</p>`);
  expect(html).toContain(`aria-label="${titre}"`);
  expect(html).not.toContain('--vainqueur');
});

test('un camp connu : son lien, sa team et son département, jamais son nom civil', () => {
  const html = rendre([place(1, 1, connu('Kpakpato', { team: { slug: 'lions', nom: 'Lions', tag: 'ATL' } }))]);

  expect(html).toContain('<a class="c-final-standings__nom" href="/joueurs/kpakpato">Kpakpato</a>');
  expect(html).toContain('<span>Lions</span> <span>Littoral</span>');
  expect(html).not.toContain('Nom Civil');
});

test('sans adresse, ni lien ; sans team ni département, pas de détail', () => {
  const html = rendre([place(1, 1, connu('Kpakpato', { departement: null }))], 'fr', () => undefined);

  expect(html).toContain('<span class="c-final-standings__nom">Kpakpato</span>');
  expect(html).not.toContain('<a ');
  expect(html).not.toContain('c-final-standings__detail');
});

test('une team n’est nommée qu’une fois', () => {
  const lions = connu('Atlantique Lions', {
    genre: 'team',
    team: { slug: 'atlantique lions', nom: 'Atlantique Lions', tag: 'ATL' },
  });
  const html = rendre([place(1, 1, lions)], 'fr', () => undefined);

  expect(html.split('Atlantique Lions')).toHaveLength(2);
  expect(html).toContain('<span class="c-final-standings__detail"><span>Littoral</span></span>');
});

test.each([
  ['fr', 'Joueur non affiché'],
  ['en', 'Player not shown'],
] as const)('en %s, des camps masqués à places partagées : le texte fixe et rien d’autre', (langue, texte) => {
  const adresseCamp = vi.fn(adresse);
  const masque = { genre: 'masque', slug: 'secret', nom: 'Secret', departement: { nom: 'Ouémé' } } as unknown as Camp;
  const html = rendre([place(3, 4, masque), place(3, 4, masque)], langue, adresseCamp);

  expect(
    html.split(`<span class="c-final-standings__nom c-final-standings__nom--masque">${texte}</span>`),
  ).toHaveLength(3);
  expect(html).not.toMatch(/<a |secret|Secret|Ouémé|c-final-standings__detail/);
  expect(adresseCamp).not.toHaveBeenCalled();
});

test('une page suivante ne dit ni vainqueur ni absence de vainqueur', () => {
  const html = rendre([place(51, 51, connu('Kpakpato')), place(65, 128, connu('Sèna'))], 'en');

  expect(html).toContain('>51st</span>');
  expect(html).toContain('>65th to 128th place, shared</span>');
  expect(html).not.toMatch(/vainqueur|medaille/);
});
