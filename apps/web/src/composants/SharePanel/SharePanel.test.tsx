import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { ComponentProps, ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { LienCourt } from '@/api/liens';
import type { PanneauPartage } from './PanneauPartage';
import { SharePanel } from './SharePanel';

const LIEN: LienCourt = {
  prefixe: 'd',
  code: 'otk3',
  adresse_courte: 'https://fbse.bj/d/otk3',
  page: '/demo/composants',
  titre: 'Open National Tekken 8 — Étape 3',
  surtitre: 'Tournoi · Tekken 8',
  langue: 'fr',
};

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const rendre = (langue: 'fr' | 'en', lien: Partial<LienCourt> = {}) =>
  renderToStaticMarkup(<SharePanel lien={{ ...LIEN, ...lien }} langue={langue} />);

test('sans JavaScript, « Partager » est un lien vers la page plein écran', () => {
  const html = rendre('fr');

  expect(html).toMatch(/<a [^>]*href="\/qr\/d\/otk3"[^>]*c-share-panel__declencheur[^>]*>.*?Partager<\/a>/);
  expect(html).not.toContain('aria-haspopup');
});

test('en anglais : la page plein écran en anglais et les libellés anglais', () => {
  const html = rendre('en', { langue: 'en' });

  expect(html).toContain('href="/en/qr/d/otk3"');
  expect(html).toContain('>Copy</button>');
  expect(html).not.toContain(' lang=');
});

test('un seul QR, nommé, à 240 px, et le lien en clair', () => {
  const html = rendre('fr');

  expect(html.match(/class="c-qr"/g)).toHaveLength(1);
  expect(html).toContain('aria-label="QR code vers fbse.bj/d/otk3"');
  expect(html).toContain('--c-qr-taille:240px');
  expect(html).toContain('value="fbse.bj/d/otk3"');
});

test('contenu servi dans une autre langue : son nom le dit', () => {
  expect(rendre('en')).toContain('<span lang="fr">Open National Tekken 8 — Étape 3</span>');
});

test('aucune mention d’affiche', () => {
  expect(rendre('fr')).not.toMatch(/l[’']affiche|A4|A5/);
});

const ARTICLE = { prefixe: 'a', code: 'sel-tk' };
const compact = (langue: 'fr' | 'en') =>
  renderToStaticMarkup(<SharePanel lien={{ ...LIEN, ...ARTICLE }} langue={langue} declencheur="compact" />);

test.each([
  ['fr', '/qr/a/sel-tk', 'Autres options de partage et QR code'],
  ['en', '/en/qr/a/sel-tk', 'More sharing options and QR code'],
] as const)('compact sans JavaScript (%s) : un lien nommé vers la page plein écran', (langue, href, nom) => {
  const lien = /<a [^>]*c-share-panel__declencheur--compact[^>]*>/.exec(compact(langue))![0];

  expect(lien).toContain(`href="${href}"`);
  expect(lien).toContain(`aria-label="${nom}"`);
  expect(lien).not.toContain('aria-haspopup');
});

const rendreBouton = () => renderToStaticMarkup(<SharePanel lien={LIEN} langue="fr" declencheur="bouton" />);

test('sans « declencheur », le bouton « Partager » est inchangé', () => {
  const html = rendre('fr');

  expect(rendreBouton()).toBe(html);
  expect(html).toContain('class="c-button c-button--secondaire c-button--44 c-share-panel__declencheur"');
  expect(html).not.toContain('--compact');
  expect(html).not.toContain('aria-label="Autres options');
});

test.each([
  ['fr', 'Partager l&#x27;article'],
  ['en', 'Share the article'],
] as const)('préfixe a : titre du panneau (%s)', (langue, attendu) => {
  expect(compact(langue)).toMatch(new RegExp(`<h2[^>]*>${attendu}</h2>`));
});

const COMMUNAUTE = { ...LIEN, prefixe: 'k', code: 'tkc' };
const SERVICES = [
  { service: 'wa', nom: 'WhatsApp' },
  { service: 'dc', nom: 'Discord' },
];

test('sans services ou avec une liste vide, le balisage est le même', () => {
  const sans = renderToStaticMarkup(<SharePanel lien={COMMUNAUTE} langue="fr" />);

  expect(renderToStaticMarkup(<SharePanel lien={COMMUNAUTE} langue="fr" services={[]} />)).toBe(sans);
  expect(sans).not.toContain('c-share-panel__choix');
  expect(sans).not.toContain('c-share-panel__legende');
});

test('avec des services : un radio par destination, la fiche affichée', () => {
  const html = renderToStaticMarkup(<SharePanel lien={COMMUNAUTE} langue="fr" services={SERVICES} />);

  expect(html.match(/type="radio"/g)).toHaveLength(3);
  expect([...html.matchAll(/<input type="radio"[^>]*>([^<]+)<\/label>/g)].map(([, nom]) => nom)).toEqual([
    'Fiche',
    'WhatsApp',
    'Discord',
  ]);
  expect(html).toContain('value="fbse.bj/k/tkc"');
  expect(html).toContain('href="/qr/k/tkc"');
  expect(html.match(/class="c-qr"/g)).toHaveLength(1);
});

test('la destination d’un service porte ses adresses', () => {
  const element = SharePanel({ lien: COMMUNAUTE, langue: 'en', services: SERVICES }) as ReactElement<
    ComponentProps<typeof PanneauPartage>
  >;
  const choix = element.props.choix!;

  expect(choix.fiche).toEqual({ nom: 'Page', legende: 'To the page on the FBSE website' });
  expect(choix.services[0]).toMatchObject({
    cle: 'wa',
    nom: 'WhatsApp',
    legende: 'To WhatsApp, through the FBSE link',
    adresse: 'https://fbse.bj/k/tkc/wa',
    affichage: 'fbse.bj/k/tkc/wa',
    telechargements: { png: '/qr/k/tkc/wa.png', svg: '/qr/k/tkc/wa.svg' },
    pleinEcran: '/en/qr/k/tkc/wa',
  });
  expect(renderToStaticMarkup(<>{choix.services[0]!.qr}</>)).toContain('aria-label="QR code to fbse.bj/k/tkc/wa"');
});

test('le composant client n’importe pas le générateur', () => {
  const source = readFileSync(path.join(process.cwd(), 'src/composants/SharePanel/PanneauPartage.tsx'), 'utf8');

  expect(source).not.toMatch(/from '[^']*(@\/qr\/|Qr\/Qr)/);
});
