import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import {
  CINQ_MANCHES as CINQ,
  fiche,
  manche,
  MASQUE,
} from '@/app/[langue]/(demo)/demo/composants/c-match-header/donnees';
import type { FicheMatch } from '@/api/matchs';
import type { Langue } from '@/i18n/langues';
import { GameScores } from './GameScores';

const rendre = (partiel: Partial<FicheMatch>, langue: Langue = 'fr') =>
  renderToStaticMarkup(<GameScores match={fiche(partiel)} langue={langue} />);

/** Les textes des cellules, ligne par ligne. */
const lignes = (html: string) =>
  html
    .split('<tr')
    .slice(1)
    .map((ligne) => [...ligne.matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/g)].map(([, contenu]) => contenu));

test('rien sans détail, ni sur un forfait', () => {
  expect(rendre({ detail: [] })).toBe('');
  for (const forfait of ['a', 'b', 'double'] as const) expect(rendre({ detail: CINQ, forfait })).toBe('');
});

test('les cinq manches, leurs personnages et leurs gagnants', () => {
  const html = rendre({ detail: CINQ });

  expect(lignes(html)).toEqual([
    ['Manche', 'Personnage · Kpakpato', 'Personnage · Zangbéto', 'Score', 'Gagnant'],
    ['Manche 1', 'Jin', 'Kazuya', '3 – 1', 'Kpakpato'],
    ['Manche 2', 'Jin', 'Kazuya', '2 – 3', 'Zangbéto'],
    ['Manche 3', 'Jin', 'Reina', '3 – 2', 'Kpakpato'],
    ['Manche 4', 'Bryan', 'Reina', '1 – 3', 'Zangbéto'],
    ['Manche 5', 'Jin', 'Kazuya', '3 – 0', 'Kpakpato'],
  ]);
  expect(html.match(/c-game-scores__personnage is-winner" role="cell">/g)).toHaveLength(5);
  expect(html).toContain('c-game-scores__personnage is-winner" role="cell">Kazuya<');
  expect(html).toContain('<caption class="u-sr-only">Manche par manche</caption>');
});

test('les rôles du tableau sont écrits, pour survivre à la mise en grille', () => {
  const html = rendre({ detail: CINQ });

  for (const role of ['table', 'rowgroup', 'row', 'columnheader', 'rowheader', 'cell']) {
    expect(html).toContain(`role="${role}"`);
  }
});

test('sans personnages, trois colonnes', () => {
  const html = rendre({ detail: [manche(1, [3, 1])] }, 'en');

  expect(lignes(html)).toEqual([
    ['Game', 'Score', 'Winner'],
    ['Game 1', '3 – 1', 'Kpakpato'],
  ]);
  expect(html).not.toContain('c-game-scores--personnages');
});

test('un seul personnage saisi : les deux colonnes, « – » ailleurs', () => {
  const html = rendre({ detail: [manche(1, [3, 1], '', 'Kazuya'), manche(2, [3, 1])] });

  expect(lignes(html)[1]).toEqual(['Manche 1', '–', 'Kazuya', '3 – 1', 'Kpakpato']);
  expect(lignes(html)[2]).toEqual(['Manche 2', '–', '–', '3 – 1', 'Kpakpato']);
});

test('sans score ni vainqueur : « – », et « En cours » sur la seule dernière manche du direct', () => {
  const detail = [manche(1, null), manche(2, null)];

  expect(lignes(rendre({ detail, etat: 'en-direct', vainqueur: null })).slice(1)).toEqual([
    ['Manche 1', '–', '–'],
    ['Manche 2', '–', 'En cours'],
  ]);
  expect(lignes(rendre({ detail })).slice(1)).toEqual([
    ['Manche 1', '–', '–'],
    ['Manche 2', '–', '–'],
  ]);
});

test('les lignes restent dans l’ordre reçu', () => {
  const html = rendre({ detail: [manche(2, [3, 1]), manche(1, [3, 1])] });

  expect(
    lignes(html)
      .slice(1)
      .map(([nom]) => nom),
  ).toEqual(['Manche 2', 'Manche 1']);
});

test('un camp masqué en en-tête et en gagnant, deux aussi', () => {
  const un = rendre({ detail: CINQ, a: MASQUE });
  expect(lignes(un)[0]).toContain('Personnage · Joueur non affiché');
  expect(lignes(un)[1]).toContain('Joueur non affiché');
  expect(un).not.toContain('Kpakpato');

  const deux = rendre({ detail: CINQ.slice(0, 2), a: MASQUE, b: MASQUE }, 'en');
  expect(deux.match(/Player not shown/g)).toHaveLength(4);
});

test('un personnage saisi en texte libre est échappé', () => {
  expect(rendre({ detail: [manche(1, [3, 1], '<b>Jin</b>')] })).toContain('&lt;b&gt;Jin&lt;/b&gt;');
});

test('le gagnant sans personnage saisi ne met pas un « – » en gras', () => {
  const html = rendre({ detail: [manche(1, [3, 1], '', 'Kazuya')] });

  expect(html).not.toContain('c-game-scores__personnage is-winner');
});

test('le personnage en gras est celui du gagnant de la manche, a puis b', () => {
  const html = rendre({ detail: [manche(1, [3, 1], 'Jin', 'Kazuya'), manche(2, [2, 3], 'Bryan', 'Reina')] });
  const cellules = [...html.matchAll(/class="c-game-scores__personnage([^"]*)" role="cell">([^<]*)</g)];

  expect(cellules.map(([, classes, nom]) => [nom, classes!.includes('is-winner')])).toEqual([
    ['Jin', true],
    ['Kazuya', false],
    ['Bryan', false],
    ['Reina', true],
  ]);
});
