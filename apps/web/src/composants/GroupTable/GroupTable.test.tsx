import { gzipSync } from 'node:zlib';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import type { Camp, FormatPhase, LigneGroupe } from '@/api/bracket';
import { joueur } from '@/app/[langue]/(demo)/demo/composants/c-bracket-match/donnees';
import { GroupTable } from './GroupTable';

const ligne = (rang: number, partiel: Partial<LigneGroupe> = {}): LigneGroupe => ({
  rang,
  camp: joueur(`Joueur ${rang}`, rang),
  joues: 3,
  gagnes: 2,
  nuls: 0,
  perdus: 1,
  manches: [4, 1],
  points: 6,
  aleatoire: false,
  ...partiel,
});

type Options = {
  format?: FormatPhase;
  langue?: 'fr' | 'en';
  qualifies?: number;
  numero?: number;
  adresseCamp?: (camp: Camp) => string | undefined;
};

function rendre(
  lignes: LigneGroupe[],
  { format = 'poules', langue = 'fr', qualifies = 2, numero = 2, adresseCamp = () => undefined }: Options = {},
) {
  return renderToStaticMarkup(
    <GroupTable groupe={{ numero, qualifies, lignes }} format={format} langue={langue} adresseCamp={adresseCamp} />,
  );
}

/** Le nom lu de chaque en-tête de colonne. */
const colonnes = (html: string) =>
  [...html.matchAll(/<th scope="col"[^>]*>(.*?)<\/th>/g)].map(([, contenu = '']) =>
    contenu.replace(/<abbr[^>]*>[^<]*<\/abbr>/, '').replace(/<[^>]+>/g, ''),
  );

const trois = [ligne(1), ligne(2), ligne(3)];

test('les colonnes d’une poule sans nul', () => {
  expect(colonnes(rendre(trois))).toEqual(['Rang', 'Participant', 'Joués', 'Victoires', 'Défaites', 'Manches']);
});

test('les nuls s’ajoutent dès qu’il y en a un', () => {
  const html = rendre([ligne(1, { nuls: 1 }), ligne(2)]);

  expect(colonnes(html)).toEqual(['Rang', 'Participant', 'Joués', 'Victoires', 'Nuls', 'Défaites', 'Manches']);
});

test('un championnat montre les nuls et les points, sous son nom', () => {
  const html = rendre(trois, { format: 'championnat' });

  expect(colonnes(html)).toEqual([
    'Rang',
    'Participant',
    'Joués',
    'Victoires',
    'Nuls',
    'Défaites',
    'Manches',
    'Points',
  ]);
  expect(html).toMatch(/<h2[^>]*>Championnat<\/h2>/);
});

test('chaque valeur tombe sous sa colonne', () => {
  const html = rendre(
    [ligne(5, { joues: 9, gagnes: 4, nuls: 3, perdus: 2, manches: [11, 6], points: 15, camp: joueur('Ayaba', 5) })],
    { format: 'championnat', qualifies: 0 },
  );
  const cellules = [...html.matchAll(/<(td|th scope="row")[^>]*>(.*?)<\/(?:td|th)>/g)].map(([, , contenu = '']) =>
    contenu.replace(/<[^>]+>/g, ''),
  );

  expect(cellules).toEqual(['5', 'Ayaba', '9', '4', '3', '2', '11–6', '15']);
});

test('l’abréviation visible est cachée et doublée du mot entier', () => {
  expect(rendre(trois)).toContain(
    '<abbr title="Joués" aria-hidden="true">J</abbr><span class="u-sr-only">Joués</span>',
  );
});

test('la poule nomme son titre, son cadre et ses lignes', () => {
  const html = rendre(trois);

  expect(html).toMatch(/<h2[^>]*>Poule 2<\/h2>/);
  expect(html).toContain('role="region" aria-labelledby="poule-2-legende" tabindex="0"');
  expect(html).toContain('<caption id="poule-2-legende" class="u-sr-only">Poule 2</caption>');
  expect(html.match(/<th scope="row"/g)).toHaveLength(3);
  expect(html).toContain('>4–1<');
});

test('l’ordre reçu est gardé', () => {
  const html = rendre([ligne(2), ligne(1)]);

  expect(html.indexOf('Joueur 2')).toBeLessThan(html.indexOf('Joueur 1'));
});

test('les places qualificatives sont marquées et lues', () => {
  const html = rendre(trois);

  expect(html.match(/<span class="c-group-table__marque" aria-hidden="true">Q<\/span>/g)).toHaveLength(2);
  expect(html.match(/<span class="u-sr-only">, qualifié<\/span>/g)).toHaveLength(2);
  expect(html).toContain('<li><span aria-hidden="true">Q\u00a0: </span>qualifié</li>');
  expect(html).not.toContain('tirage au sort');
});

test('sans qualifié ni tirage au sort : ni marque ni légende', () => {
  const html = rendre(trois, { qualifies: 0 });

  expect(html).not.toMatch(/>Q<|qualifié|<ul/);
});

test('un rang tiré au sort est signalé', () => {
  const html = rendre([ligne(1, { aleatoire: true })], { qualifies: 0 });

  expect(html).toContain(
    '<span aria-hidden="true">*</span><span class="u-sr-only">, départagé par tirage au sort</span>',
  );
  expect(html).toContain('<li><span aria-hidden="true">*\u00a0: </span>départagé par tirage au sort</li>');
});

test('un joueur ou une team montré mène à sa page quand elle existe', () => {
  const equipe = { ...(joueur('Amazones') as Extract<Camp, { slug: string }>), genre: 'team' as const };
  const html = rendre([ligne(1), ligne(2, { camp: equipe })], {
    adresseCamp: (camp) => (camp.genre === 'team' ? '/teams/amazones' : '/joueurs/joueur-1'),
  });

  expect(html).toContain('href="/joueurs/joueur-1">Joueur 1</a>');
  expect(html).toContain('href="/teams/amazones">Amazones</a>');
});

test('sans adresse, aucun lien', () => {
  expect(rendre(trois)).not.toContain('<a ');
});

test('un camp masqué : le texte seul, aucune adresse demandée, ses résultats restent', () => {
  const adresseCamp = vi.fn(() => '/joueurs/x');
  const html = rendre([ligne(1, { camp: { genre: 'masque' }, points: 7, manches: [5, 2] })], {
    format: 'championnat',
    adresseCamp,
  });

  expect(html).toContain('Joueur non affiché');
  expect(adresseCamp).not.toHaveBeenCalled();
  expect(html).not.toContain('<a ');
  expect(html).toContain('>5–2<');
  expect(html).toContain('>7<');
});

test('en anglais', () => {
  const html = rendre([ligne(1, { camp: { genre: 'masque' } })], { langue: 'en' });

  expect(colonnes(html)).toEqual(['Rank', 'Participant', 'Played', 'Won', 'Lost', 'Games']);
  expect(html).toContain('Player not shown');
  expect(html).toContain('qualified');
});

test('trente-deux poules de quatre tiennent sous 10 Ko compressés', () => {
  const html = Array.from({ length: 32 }, (_, i) =>
    rendre(
      [1, 2, 3, 4].map((rang) => ligne(rang)),
      { numero: i + 1 },
    ),
  ).join('');

  expect(gzipSync(html).length).toBeLessThanOrEqual(10 * 1024);
});

test('la légende suit la ponctuation de la langue', () => {
  const lignes = [ligne(1, { aleatoire: true })];

  expect(rendre(lignes)).toContain('<span aria-hidden="true">Q\u00a0: </span>qualifié');
  expect(rendre(lignes, { langue: 'en' })).toContain('<span aria-hidden="true">Q: </span>qualified');
  expect(rendre(lignes, { langue: 'en' })).toContain('<span aria-hidden="true">*: </span>ranked by random draw');
});
