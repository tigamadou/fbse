// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheAssociation } from '@/api/associations';
import type { Langue } from '@/i18n/langues';
import { ClubTeams } from './ClubTeams';

type TeamDuClub = FicheAssociation['teams'][number];

const team = (slug: string, partiel: Partial<TeamDuClub> = {}): TeamDuClub => ({
  slug,
  nom: `Team ${slug}`,
  tag: slug.toUpperCase(),
  logo: null,
  ville: 'Cotonou',
  membres: 8,
  jeux: [
    { slug: 'b', nom: 'Jeu B', code: 'B' },
    { slug: 'a', nom: 'Jeu A', code: 'A' },
  ],
  ...partiel,
});

const rendre = (
  teams: TeamDuClub[],
  langue: Langue = 'fr',
  adresse: (slug: string) => string | undefined = (slug) => `/teams/${slug}`,
) => renderToStaticMarkup(<ClubTeams teams={teams} langue={langue} adresse={adresse} />);
const lire = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const cartes = (html: string) => [...lire(html).querySelectorAll('.c-club-teams article')];
const lignes = (carte: Element) => [...carte.querySelectorAll('.c-card__ligne')].map((ligne) => ligne.textContent);

test('sans team, rien', () => {
  expect(rendre([])).toBe('');
});

test('une carte par team, en h3, dans l’ordre reçu, avec tag, jeux, ville et membres', () => {
  const [premiere, seconde] = cartes(rendre([team('zz'), team('aa', { membres: 1 })]));

  expect(premiere!.querySelector('h3')?.textContent).toBe('Team zz [ZZ]');
  expect(seconde!.querySelector('h3')?.textContent).toBe('Team aa [AA]');
  expect(lignes(premiere!)).toEqual(['Jeu B · Jeu A · Cotonou', '8\u00a0membres']);
  expect(lignes(seconde!)).toEqual(['Jeu B · Jeu A · Cotonou', '1\u00a0membre']);
});

test('les membres en anglais', () => {
  expect(lignes(cartes(rendre([team('aa')], 'en'))[0]!)[1]).toBe('8\u00a0members');
});

test('le logo est décoratif, sinon le tag en repli', () => {
  const logo = { adresse: '/logo.webp', largeur: 100, hauteur: 100, partage: '/logo.jpg', declinaisons: [] };
  const [avec, sans] = cartes(rendre([team('aa', { logo }), team('bb')]));

  expect(avec!.querySelector('img')?.getAttribute('alt')).toBe('');
  expect(sans!.querySelector('img')).toBeNull();
  expect(sans!.querySelector('.c-card__vignette')?.textContent).toBe('BB');
});

test('un lien vers l’adresse de la team ; sans adresse, aucun lien', () => {
  expect(
    cartes(rendre([team('aa')]))[0]!
      .querySelector('a')
      ?.getAttribute('href'),
  ).toBe('/teams/aa');
  expect(lire(rendre([team('aa')], 'fr', () => undefined)).querySelector('a')).toBeNull();
});

test('une team sans jeu : ni ligne vide ni séparateur orphelin', () => {
  expect(lignes(cartes(rendre([team('aa', { jeux: [] })]))[0]!)).toEqual(['Cotonou', '8\u00a0membres']);
});

test('aucun joueur : seuls les champs de la team sortent', () => {
  const avecJoueur = { ...team('aa'), effectif: [{ joueur: { pseudo: 'Fantôme' } }] } as TeamDuClub;

  expect(rendre([avecJoueur])).not.toContain('Fantôme');
});

test.each(['fr', 'en'] as const)('une team sans membre : aucune ligne d’effectif (%s)', (langue) => {
  const html = rendre([team('aa', { membres: 0 })], langue);

  expect(lignes(cartes(html)[0]!)).toEqual(['Jeu B · Jeu A · Cotonou']);
});
