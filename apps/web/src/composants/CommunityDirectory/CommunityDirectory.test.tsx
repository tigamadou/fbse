import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { LigneCommunaute } from '@/api/communautes';
import { CommunityDirectory } from './CommunityDirectory';

const communaute = (partiel: Partial<LigneCommunaute> = {}): LigneCommunaute => ({
  slug: 'alpha',
  nom: 'Alpha',
  sigle: 'TKC',
  jeux: [{ slug: 'a', nom: 'Jeu A', code: 'JA' }],
  ville: 'Cotonou',
  departement: { cle: 'littoral', nom: 'Littoral' },
  type: 'joueurs',
  membres: 312,
  plateformes: [
    { service: 'wa', nom: 'WhatsApp' },
    { service: 'dc', nom: 'Discord' },
    { service: 'fb', nom: 'Facebook' },
  ],
  lien: { prefixe: 'k', code: 'tkc' },
  ...partiel,
});

type Proprietes = Parameters<typeof CommunityDirectory>[0];

const rendre = (changements: Partial<Proprietes> = {}) =>
  renderToStaticMarkup(
    <CommunityDirectory
      langue="fr"
      communautes={[communaute()]}
      adresse={(slug) => `/communautes/${slug}`}
      {...changements}
    />,
  );

const carte = (partiel: Partial<LigneCommunaute>, changements: Partial<Proprietes> = {}) =>
  rendre({ communautes: [communaute(partiel)], ...changements });

const infos = (html: string) => /<p class="c-community-directory__infos">(.*?)<\/p>/.exec(html)![1];
const jeu = (rang: number) => ({ slug: `j${rang}`, nom: `Jeu ${rang}`, code: `J${rang}` });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

test('sans communauté, rien : les états vides sont à la page', () => {
  expect(rendre({ communautes: [] })).toBe('');
});

test('l’ordre reçu est gardé', () => {
  const html = rendre({ communautes: [communaute({ slug: 'z', nom: 'Zou' }), communaute({ slug: 'a', nom: 'Ah' })] });

  expect(html.indexOf('>Zou<')).toBeLessThan(html.indexOf('>Ah<'));
  expect(html).toMatch(/^<ul role="list" class="c-community-directory">/);
});

test('titres en h2 par défaut, en h3 dans les similaires, liés à la fiche', () => {
  const lien = '<a class="c-community-directory__lien" href="/communautes/alpha">Alpha</a>';

  expect(rendre()).toContain(`<h2 class="c-community-directory__titre">${lien}</h2>`);
  expect(rendre({ niveau: 3 })).toContain(`<h3 class="c-community-directory__titre">${lien}</h3>`);
});

test('le sigle est décoratif', () => {
  expect(rendre()).toContain('<span class="c-community-directory__sigle" aria-hidden="true">TKC</span>');
});

test('« Rejoindre » passe par le lien court du premier service, sans suivi ni préfixe de langue', () => {
  const html = rendre();

  expect(html).toMatch(
    /<a target="_blank" rel="nofollow noopener noreferrer" href="\/k\/tkc\/wa" class="c-button [^"]*">Rejoindre · WhatsApp<span class="u-sr-only">, Alpha \(nouvel onglet\)<\/span><\/a>/,
  );
  expect(html.match(/href="\/k\//g)).toHaveLength(1);
  expect(html).toContain('href="/qr/k/tkc/wa"');
  expect(html).toContain('aria-label="Afficher le QR de Alpha"');
});

test('en anglais, seul le plein écran porte la langue', () => {
  const html = rendre({ langue: 'en' });

  expect(html).toContain('Join · WhatsApp<span class="u-sr-only">, Alpha (opens in a new tab)</span></a>');
  expect(html).toContain('href="/k/tkc/wa"');
  expect(html).not.toContain('/en/k/');
  expect(html).toContain('href="/en/qr/k/tkc/wa"');
});

test('les plateformes sont nommées, dans une liste étiquetée', () => {
  expect(rendre()).toContain(
    '<ul role="list" class="c-community-directory__plateformes" aria-label="Plateformes">' +
      '<li>WhatsApp</li><li>Discord</li><li>Facebook</li></ul>',
  );
});

test('un ou deux jeux sont nommés ; dès trois, « Multi-jeux »', () => {
  expect(infos(carte({ jeux: [jeu(1)] }))).toBe('Jeu 1 · Cotonou');
  expect(infos(carte({ jeux: [jeu(1), jeu(2)] }))).toBe('Jeu 1 · Jeu 2 · Cotonou');
  const trois = { jeux: [jeu(1), jeu(2), jeu(3)] };
  expect(infos(carte(trois))).toBe('Multi-jeux · Cotonou');
  expect(infos(carte(trois, { langue: 'en' }))).toBe('Multi-game · Cotonou');
});

test('sans ville, « Nationale » ; le type est dit, sauf « joueurs »', () => {
  expect(infos(carte({ ville: null, departement: null }))).toBe('Jeu A · Nationale');
  expect(infos(carte({ ville: null, departement: null }, { langue: 'en' }))).toBe('Jeu A · Nationwide');
  expect(infos(carte({ type: 'feminine' }))).toBe('Jeu A · féminine · Cotonou');
  expect(infos(carte({ type: 'scolaire' }, { langue: 'en' }))).toBe('Jeu A · school · Cotonou');
  expect(infos(carte({ jeux: [] }))).toBe('Cotonou');
});

test.each([
  [1, '1\u00a0membre'],
  [1200, '1\u202f200\u00a0membres'],
])('écrit %i membres', (membres, texte) => {
  expect(carte({ membres })).toContain(`<p class="c-community-directory__membres">${texte}</p>`);
});

test('zéro membre : rien', () => {
  expect(carte({ membres: 0 })).not.toContain('__membres');
});

test('sans lien publié : « Voir la fiche » à la place de « Rejoindre » et du QR', () => {
  const html = carte({ plateformes: [] });

  expect(html).not.toContain('Rejoindre');
  expect(html).not.toContain('c-community-directory__qr');
  expect(html).not.toContain('href="/k/');
  expect(html).not.toContain('__plateformes');
  expect(html).toMatch(/<a href="\/communautes\/alpha" class="c-button c-button--secondaire[^"]*">Voir la fiche/);
});

test('sans lien publié ni fiche : ni bouton ni lien', () => {
  const html = carte({ plateformes: [] }, { adresse: () => undefined });

  expect(html).not.toContain('<a ');
  expect(html).not.toContain('__actions');
});

test('sans lien publié ni membre, pas de ligne vide', () => {
  expect(carte({ plateformes: [], membres: 0 })).not.toContain('__ligne');
});

test('sans fiche : titre sans lien, « Rejoindre » et QR présents, modale sans lien vers la fiche', () => {
  const html = rendre({ adresse: () => undefined });

  expect(html).toContain('<h2 class="c-community-directory__titre">Alpha</h2>');
  expect(html).toContain('href="/k/tkc/wa"');
  expect(html).toContain('c-community-directory__qr');
  expect(html).not.toContain('Voir la fiche');
});
