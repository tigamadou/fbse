import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { lireLien, type LienCourt } from '@/api/liens';
import PageQr, { generateMetadata } from './page';

vi.mock('@/api/liens', () => ({ lireLien: vi.fn() }));

const LIEN: LienCourt = {
  prefixe: 'd',
  code: 'otk3',
  adresse_courte: 'https://fbse.bj/d/otk3',
  page: '/demo/composants',
  titre: 'Open National Tekken 8 — Étape 3',
  surtitre: 'Tournoi · Tekken 8',
  langue: 'fr',
};

const params = (langue: string, prefixe = 'd', code = 'otk3') => Promise.resolve({ langue, prefixe, code });
const rendre = async (...p: Parameters<typeof params>) => renderToStaticMarkup(await PageQr({ params: params(...p) }));
const publie = (lien: Partial<LienCourt> = {}) =>
  vi.mocked(lireLien).mockResolvedValue({ etat: 'ok', lien: { ...LIEN, ...lien } });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.mocked(lireLien).mockReset();
  publie();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('affiche sur-titre, nom, QR nommé, invitation, lien sans schéma et sigle', async () => {
  const html = await rendre('fr');

  expect(html).toContain('<main class="p-qr">');
  expect(html).toContain('>Tournoi · Tekken 8</p>');
  expect(html).toContain('>Open National Tekken 8 — Étape 3</h1>');
  expect(html).toContain('aria-label="QR code vers fbse.bj/d/otk3"');
  expect(html).toContain('>Scannez pour ouvrir la page</p>');
  expect(html).toContain('>fbse.bj/d/otk3</p>');
  expect(html).toContain('>FBSE</p>');
  expect(html).toContain('href="/demo/composants"');
  expect(html).toContain('aria-label="Fermer"');
  expect(html).not.toContain(' lang=');
  expect(lireLien).toHaveBeenCalledWith('d', 'otk3', 'fr');
});

test('préfixe « i » : son invitation', async () => {
  publie({ prefixe: 'i' });

  expect(await rendre('fr', 'i')).toContain('Scannez pour vous inscrire');
});

test('en anglais : textes anglais et « Close » vers la page en anglais', async () => {
  publie({ langue: 'en', titre: 'Open National Tekken 8 — Stage 3' });

  const html = await rendre('en');

  expect(html).toContain('Scan to open the page');
  expect(html).toContain('aria-label="Close"');
  expect(html).toContain('href="/en/demo/composants"');
  expect(html).not.toContain(' lang=');
  expect(lireLien).toHaveBeenCalledWith('d', 'otk3', 'en');
});

test('contenu servi dans une autre langue : nom et sur-titre le disent', async () => {
  const html = await rendre('en');

  expect(html).toContain('<span lang="fr">Open National Tekken 8 — Étape 3</span></h1>');
  expect(html).toContain('<span lang="fr">Tournoi · Tekken 8</span></p>');
});

test('sur-titre vide : pas d’élément vide', async () => {
  publie({ surtitre: '' });

  expect(await rendre('fr')).not.toContain('p-qr__surtitre');
});

test.each(['introuvable', 'supprime'] as const)('%s : renvoie vers le lien court', async (etat) => {
  vi.mocked(lireLien).mockResolvedValue({ etat });

  for (const langue of ['fr', 'en']) {
    await expect(rendre(langue)).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/d/otk3;307;' });
  }
});

test('le renvoi ne peut pas sortir du site', async () => {
  vi.mocked(lireLien).mockResolvedValue({ etat: 'introuvable' });

  await expect(rendre('fr', '\\evil.test', 'a?b')).rejects.toMatchObject({
    digest: 'NEXT_REDIRECT;replace;/%5Cevil.test/a%3Fb;307;',
  });
});

test('API injoignable : un message, « Réessayer », aucun QR', async () => {
  vi.mocked(lireLien).mockResolvedValue({ etat: 'indisponible' });

  const fr = await rendre('fr');
  expect(fr).toContain('Le lien est momentanément indisponible.');
  expect(fr).toContain('href="/qr/d/otk3">Réessayer</a>');
  expect(fr).not.toContain('c-qr');
  expect(await rendre('en')).toContain('href="/en/qr/d/otk3">Try again</a>');
});

test('publié : métadonnées au nom du contenu, jamais indexées', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: LIEN.titre,
    alternates: { canonical: 'https://fbse.bj/qr/d/otk3' },
    robots: { index: false, follow: false },
  });
});

test.each(['introuvable', 'supprime', 'indisponible'] as const)(
  '%s : métadonnées non indexées, sans nom de contenu',
  async (etat) => {
    vi.mocked(lireLien).mockResolvedValue({ etat });

    expect(await generateMetadata({ params: params('fr') })).toEqual({
      title: 'Partager',
      robots: { index: false, follow: false },
    });
  },
);

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre('de')).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});

test.each([
  ['fr', 'l', 'Scannez pour voir le lieu'],
  ['en', 'k', 'Scan to view the community'],
])('préfixes l et k : leur invitation (%s, %s)', async (langue, prefixe, invitation) => {
  publie({ prefixe });

  expect(await rendre(langue, prefixe)).toContain(invitation);
});
