// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { LienCourt } from '@/api/liens';
import type { Langue } from '@/i18n/langues';
import { ShareCard } from './ShareCard';

const lien = (prefixe: string): LienCourt => ({
  prefixe,
  code: 'demo',
  adresse_courte: `https://fbse.bj/${prefixe}/demo`,
  page: '/demo/composants',
  titre: 'Titre fictif',
  surtitre: '',
  langue: 'fr',
});
const rendre = (prefixe: string, langue: Langue) =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(<ShareCard lien={lien(prefixe)} langue={langue} />),
    'text/html',
  );

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each(['j', 'e'])('le QR et le lien en clair (%s)', (prefixe) => {
  const page = rendre(prefixe, 'fr');

  expect(page.querySelector('[role="img"]')?.getAttribute('aria-label')).toBe(`QR code vers fbse.bj/${prefixe}/demo`);
  expect(page.querySelector('.c-share-card__lien')?.textContent).toBe(`fbse.bj/${prefixe}/demo`);
});

test.each<[string, Langue, string, string]>([
  ['j', 'fr', '/qr/j/demo', 'Afficher en plein écran'],
  ['j', 'en', '/en/qr/j/demo', 'Show full screen'],
  ['e', 'fr', '/qr/e/demo', 'Afficher en plein écran'],
  ['e', 'en', '/en/qr/e/demo', 'Show full screen'],
])('un lien vers le plein écran (%s, %s)', (prefixe, langue, href, libelle) => {
  const liens = [...rendre(prefixe, langue).querySelectorAll('a')];

  expect(liens.map((a) => [a.getAttribute('href'), a.textContent])).toEqual([[href, libelle]]);
});

test('ni titre ni bouton', () => {
  expect(rendre('j', 'fr').querySelector('h1, h2, h3, h4, button')).toBeNull();
});
