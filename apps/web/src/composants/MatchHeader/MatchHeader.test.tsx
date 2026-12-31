import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import {
  fiche,
  joueur,
  KPAKPATO,
  MASQUE,
  ZANGBETO,
} from '@/app/[langue]/(demo)/demo/composants/c-match-header/donnees';
import type { Camp, FicheMatch } from '@/api/matchs';
import type { Langue } from '@/i18n/langues';
import { MatchHeader } from './MatchHeader';

const sansAdresse = () => undefined;

const rendre = (match: FicheMatch, langue: Langue = 'fr', adresse: (c: Camp) => string | undefined = sansAdresse) =>
  renderToStaticMarkup(<MatchHeader match={match} tour="Grande finale" langue={langue} adresseCamp={adresse} />);

/** Le bloc d'un camp, de sa balise ouvrante à la suivante. */
const camp = (html: string, cote: 'a' | 'b') => {
  const debut = html.lastIndexOf('<', html.indexOf(`c-match-header__camp--${cote}`));
  const fin = html.indexOf(cote === 'a' ? 'c-match-header__resultat' : '<dl', debut);
  return html.slice(debut, html.lastIndexOf('<', fin));
};

/** Le texte lu, balise par balise. */
const lu = (html: string) =>
  html
    .replace(/<[^>]+>/g, '|')
    .split('|')
    .filter(Boolean)
    .join(' ');

test('le tour, le nombre de manches et le statut, sans aucun titre', () => {
  const html = rendre(fiche());

  expect(html).toContain('<p class="c-match-header__tour">Grande finale · BO5</p>');
  expect(html).toContain('c-status--termine');
  expect(html).not.toMatch(/<h[1-6]/);
});

test.each([
  ['a', 'b'],
  ['b', 'a'],
] as const)('vainqueur %s : la graisse, le mot et le score sur le bon camp', (vainqueur, perdant) => {
  const html = rendre(fiche({ vainqueur }));

  expect(camp(html, vainqueur)).toContain('is-winner');
  expect(camp(html, vainqueur)).toContain('>Vainqueur<');
  expect(camp(html, perdant)).toContain('is-loser');
  expect(camp(html, perdant)).not.toContain('Vainqueur');
  expect(html).toContain(`c-match-header__chiffre ${vainqueur === 'a' ? 'is-winner' : 'is-loser'}">3<`);
});

test('un score inégal sans vainqueur ne marque personne', () => {
  const html = rendre(fiche({ vainqueur: null }));

  expect(html).not.toContain('is-winner');
  expect(html).not.toContain('is-loser');
  expect(html).not.toContain('Vainqueur');
});

test.each([
  ['a', 'b', ['a'], ''],
  ['b', 'a', ['b'], ''],
  ['double', null, ['a', 'b'], 'Double forfait'],
] as const)('forfait %s : aucun chiffre, même avec un score servi', (forfait, vainqueur, fautifs, sous) => {
  const html = rendre(fiche({ forfait, vainqueur, score: [2, 0] }));

  expect(html).not.toContain('c-match-header__chiffre');
  expect(html).toContain('<span class="u-sr-only">contre</span>');
  for (const cote of ['a', 'b'] as const) {
    expect(camp(html, cote).includes('>Forfait<')).toBe((fautifs as readonly string[]).includes(cote));
  }
  expect(html.includes('>Double forfait<')).toBe(sous !== '');
  expect(html.includes('>Vainqueur<')).toBe(vainqueur !== null);
});

test('un match nul est écrit, sans vainqueur', () => {
  const html = rendre(fiche({ score: [1, 1], vainqueur: null, manches: 2 }));

  expect(html).toContain('<p class="c-match-header__mention">Match nul</p>');
  expect(html).not.toContain('is-winner');
});

test('à venir, en direct, annulé, exempté', () => {
  const aVenir = rendre(fiche({ etat: 'a-venir', score: null, vainqueur: null }));
  expect(aVenir).toContain('c-status--a-venir');
  expect(aVenir).not.toContain('c-match-header__chiffre');
  expect(aVenir).not.toContain('c-match-header__mention');

  const direct = rendre(fiche({ etat: 'en-direct', score: [1, 1], vainqueur: null }));
  expect(direct).toContain('En direct</span>');
  expect(direct).toContain('c-match-header__chiffre');

  const annule = rendre(fiche({ etat: 'annule', vainqueur: null }));
  expect(annule).toContain('>Match annulé<');
  expect(annule).not.toContain('c-match-header__chiffre');

  const exempte = rendre(fiche({ etat: 'exempte', b: { genre: 'exempt' }, score: null, vainqueur: null }));
  expect(exempte).not.toContain('c-status');
  expect(exempte).toContain('>exempté<');
});

test('les lignes d’un camp : team et département, sans team, ou le département seul d’une team', () => {
  const html = rendre(fiche());

  expect(camp(html, 'a')).toContain('>[CTN] Cotonou Titans · Littoral<');
  expect(camp(html, 'b')).toContain('>Sans team · Ouémé<');
  expect(html).not.toContain('Jean Fictif');

  const teams = rendre(
    fiche({
      a: joueur('Cotonou Titans', { genre: 'team', departement: { cle: 'littoral', nom: 'Littoral' } }),
      b: joueur('Akpakpa', { genre: 'team', departement: null }),
    }),
  );
  expect(camp(teams, 'a')).toContain('>Littoral<');
  expect(camp(teams, 'b')).not.toContain('c-match-header__ligne');
  expect(rendre(fiche({ b: joueur('Gbèto', { departement: null }) }), 'en')).toContain('>No team<');
});

test('l’avatar est une image prioritaire décorative, sinon un rond caché', () => {
  const html = rendre(fiche());

  expect(camp(html, 'a')).toContain('fetchPriority="high"');
  expect(camp(html, 'a')).toContain('alt=""');
  expect(camp(html, 'b')).toContain('<span class="c-match-header__avatar" aria-hidden="true"></span>');
});

test('un camp nommé avec une adresse devient un lien, l’autre non', () => {
  const adresse = vi.fn((c: Camp) => (c === KPAKPATO ? '/joueurs/kpakpato' : undefined));
  const html = rendre(fiche(), 'fr', adresse);

  expect(camp(html, 'a')).toMatch(/^<a [^>]*href="\/joueurs\/kpakpato"/);
  expect(camp(html, 'b')).toMatch(/^<div /);
  expect(adresse.mock.calls.map(([c]) => c)).toEqual([KPAKPATO, ZANGBETO]);
});

test.each([
  ['fr', 'Joueur non affiché'],
  ['en', 'Player not shown'],
] as const)('un camp masqué : la seule mention, sans lien, image, team ni département (%s)', (langue, mention) => {
  const adresse = vi.fn(() => '/joueurs/x');
  const html = rendre(fiche({ a: MASQUE, vainqueur: 'a' }), langue, adresse);
  const a = camp(html, 'a');

  expect(a).toContain(`>${mention}<`);
  expect(a).not.toMatch(/<a |<img|c-match-header__ligne/);
  expect(a).toContain('is-winner');
  expect(adresse.mock.calls).toEqual([[ZANGBETO]]);
});

test('deux camps masqués ou exemptés dans un même match', () => {
  const adresse = vi.fn(() => '/x');
  const masques = rendre(fiche({ a: MASQUE, b: MASQUE }), 'fr', adresse);
  expect(masques.match(/>Joueur non affiché</g)).toHaveLength(2);
  expect(masques).not.toMatch(/<a |<img/);

  const exempte = { genre: 'exempt' } as const;
  const exempts = rendre(
    fiche({ a: exempte, b: exempte, etat: 'exempte', score: null, vainqueur: null }),
    'en',
    adresse,
  );
  expect(exempts.match(/>bye</g)).toHaveLength(2);
  expect(adresse).not.toHaveBeenCalled();
});

test('des camps en attente se nomment par leur provenance', () => {
  const html = rendre(
    fiche({
      etat: 'a-venir',
      score: null,
      vainqueur: null,
      a: { genre: 'attente', issue: 'vainqueur', match: 27 },
      b: { genre: 'attente', issue: null, match: null },
    }),
  );

  expect(camp(html, 'a')).toContain('>vainqueur de M27<');
  expect(camp(html, 'b')).toContain('>à déterminer<');
});

test('les informations : tournoi, phase, date, heure du Bénin, poste', () => {
  const html = lu(rendre(fiche({ horaire: '2026-10-04T23:30:00Z' })));

  expect(html).toContain(
    'Tournoi Open National Tekken 8 Phase Grande finale Date lun. 5 oct. 2026 Heure 0\u00a0h\u00a030',
  );
  expect(html).toContain('Poste Poste 1');
  expect(html).not.toContain('Benin time');
  expect(lu(rendre(fiche(), 'en'))).toMatch(/Time 18:30\s+Benin time/);
});

test('sans horaire ni poste, ni Date, ni Heure, ni Poste', () => {
  const html = rendre(fiche({ horaire: null, poste: '' }));

  expect(html.match(/<dt>/g)).toHaveLength(2);
});

test('le nom du tournoi porte sa langue quand elle diffère de la page', () => {
  expect(rendre(fiche(), 'en')).toContain('<dd lang="fr">Open National Tekken 8</dd>');
  expect(rendre(fiche(), 'fr')).toContain('<dd>Open National Tekken 8</dd>');
});

test('le résultat corrigé est daté, et l’arbitre jamais écrit', () => {
  expect(rendre(fiche())).not.toContain('corrigé');
  const html = rendre(fiche({ corrige_le: '2026-10-05T10:00:00Z' }));

  expect(html).toContain('Résultat corrigé le lun. 5 oct. 2026');
  expect(html).not.toMatch(/arbitre/i);
});
