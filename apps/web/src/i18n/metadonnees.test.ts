import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { metadonnees } from './metadonnees';

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj/');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('titre, description, canonique et hreflang absolus', () => {
  expect(metadonnees({ langue: 'en', chemin: '/contact', titre: 'Contact', description: 'Write to us' })).toEqual({
    title: 'Contact',
    description: 'Write to us',
    alternates: {
      canonical: 'https://fbse.bj/en/contact',
      languages: {
        fr: 'https://fbse.bj/contact',
        en: 'https://fbse.bj/en/contact',
        'x-default': 'https://fbse.bj/contact',
      },
    },
  });
});

test('une page non indexée le dit aux moteurs', () => {
  const resultat = metadonnees({ langue: 'fr', chemin: '/', titre: 'FBSE', indexer: false });

  expect(resultat.robots).toEqual({ index: false, follow: false });
});

test('sans demande, robots est hérité', () => {
  expect(metadonnees({ langue: 'fr', chemin: '/', titre: 'FBSE', indexer: true })).not.toHaveProperty('robots');
  expect(metadonnees({ langue: 'fr', chemin: '/', titre: 'FBSE' })).not.toHaveProperty('robots');
});
