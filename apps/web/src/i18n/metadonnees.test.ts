import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { IMAGE_PARTAGE_DEFAUT, metadonnees } from './metadonnees';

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

const partager = (image: string | null, langue: 'fr' | 'en' = 'fr', langueContenu: 'fr' | 'en' = 'fr') =>
  metadonnees({
    langue,
    chemin: '/actualites/x',
    titre: 'Titre',
    partage: { image, description: 'Une description', langueContenu, publieLe: '2026-10-02T09:00:00Z' },
  });

test('avec partage : image relative rendue absolue', () => {
  const resultat = partager('/media/x.jpg');

  expect(IMAGE_PARTAGE_DEFAUT).toBe('/partage/defaut.jpg');
  expect(resultat.openGraph).toEqual({
    type: 'article',
    siteName: 'FBSE',
    url: 'https://fbse.bj/actualites/x',
    title: 'Titre',
    description: undefined,
    locale: 'fr_FR',
    publishedTime: '2026-10-02T09:00:00Z',
    images: [
      {
        url: 'https://fbse.bj/media/x.jpg',
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: 'Une description',
      },
    ],
  });
  expect(resultat.twitter).toEqual({
    card: 'summary_large_image',
    title: 'Titre',
    description: undefined,
    images: ['https://fbse.bj/media/x.jpg'],
  });
});

test('la description des balises est celle de la page', () => {
  const resultat = metadonnees({
    langue: 'fr',
    chemin: '/actualites/x',
    titre: 'Titre',
    description: 'Chapô',
    partage: { image: null, description: 'Photo', langueContenu: 'fr', publieLe: '2026-10-02T09:00:00Z' },
  });

  expect(resultat.openGraph).toMatchObject({ description: 'Chapô' });
  expect(resultat.twitter).toMatchObject({ description: 'Chapô' });
});

test('image absolue conservée', () => {
  expect(partager('https://images.example/x.jpg').twitter).toMatchObject({
    images: ['https://images.example/x.jpg'],
  });
});

test('sans photo : l’image au sigle', () => {
  expect(partager(null).twitter).toMatchObject({ images: ['https://fbse.bj/partage/defaut.jpg'] });
});

test('page en anglais, contenu en français : canonique /en, og:locale fr_FR', () => {
  const resultat = partager(null, 'en', 'fr');

  expect(resultat.alternates!.canonical).toBe('https://fbse.bj/en/actualites/x');
  expect(resultat.openGraph).toMatchObject({ url: 'https://fbse.bj/en/actualites/x', locale: 'fr_FR' });
  expect(partager(null, 'en', 'en').openGraph).toMatchObject({ locale: 'en_GB' });
});

test('sans partage : ni openGraph ni twitter', () => {
  const resultat = metadonnees({ langue: 'fr', chemin: '/', titre: 'FBSE' });

  expect(resultat).not.toHaveProperty('openGraph');
  expect(resultat).not.toHaveProperty('twitter');
});

test('sans date de parution : type website, aucune date', () => {
  const resultat = metadonnees({
    langue: 'fr',
    chemin: '/selections/x',
    titre: 'Titre',
    partage: { image: null, description: 'Photo', langueContenu: 'fr' },
  });

  expect(resultat.openGraph).toMatchObject({ type: 'website', url: 'https://fbse.bj/selections/x' });
  expect(resultat.openGraph).not.toHaveProperty('publishedTime');
});

test('avec une date : inchangé', () => {
  expect(partager(null).openGraph).toMatchObject({ type: 'article', publishedTime: '2026-10-02T09:00:00Z' });
});
