import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { lireLienService, type LienCourt } from '@/api/liens';
import PageQrService, { generateMetadata } from './page';

vi.mock('@/api/liens', () => ({ lireLienService: vi.fn() }));

const LIEN: LienCourt = {
  prefixe: 'k',
  code: 'tkc',
  adresse_courte: 'https://fbse.bj/k/tkc/wa',
  page: '/communautes/tekken-cotonou',
  titre: 'Tekken Cotonou',
  surtitre: 'WhatsApp',
  langue: 'fr',
  service: { cle: 'wa', nom: 'WhatsApp' },
};

const params = (langue: string, prefixe = 'k', code = 'tkc', service = 'wa') =>
  Promise.resolve({ langue, prefixe, code, service });
const rendre = async (...p: Parameters<typeof params>) =>
  renderToStaticMarkup(await PageQrService({ params: params(...p) }));

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.mocked(lireLienService).mockReset().mockResolvedValue({ etat: 'ok', lien: LIEN });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('affiche le nom, le service, le QR à trois parties et son invitation', async () => {
  const html = await rendre('fr');

  expect(html).toContain('>Tekken Cotonou</h1>');
  expect(html).toContain('>WhatsApp</p>');
  expect(html).toContain('aria-label="QR code vers fbse.bj/k/tkc/wa"');
  expect(html).toContain('>fbse.bj/k/tkc/wa</p>');
  expect(html).toContain('>Scannez pour rejoindre la communauté</p>');
  expect(html).toContain('href="/communautes/tekken-cotonou"');
  expect(lireLienService).toHaveBeenCalledWith('k', 'tkc', 'wa', 'fr');
});

test('en anglais', async () => {
  const html = await rendre('en');

  expect(html).toContain('Scan to join the community');
  expect(html).toContain('aria-label="Close"');
  expect(html).toContain('href="/en/communautes/tekken-cotonou"');
  expect(lireLienService).toHaveBeenCalledWith('k', 'tkc', 'wa', 'en');
});

test.each(['introuvable', 'supprime'] as const)('%s : renvoie vers le lien court', async (etat) => {
  vi.mocked(lireLienService).mockResolvedValue({ etat });

  for (const langue of ['fr', 'en']) {
    await expect(rendre(langue)).rejects.toMatchObject({ digest: 'NEXT_REDIRECT;replace;/k/tkc/wa;307;' });
  }
});

test('le renvoi ne peut pas sortir du site', async () => {
  vi.mocked(lireLienService).mockResolvedValue({ etat: 'introuvable' });

  await expect(rendre('fr', '\\evil.test', 'tkc', 'a?b')).rejects.toMatchObject({
    digest: 'NEXT_REDIRECT;replace;/%5Cevil.test/tkc/a%3Fb;307;',
  });
});

test('API injoignable : un message, « Réessayer », aucun QR', async () => {
  vi.mocked(lireLienService).mockResolvedValue({ etat: 'indisponible' });

  const fr = await rendre('fr');
  expect(fr).toContain('href="/qr/k/tkc/wa">Réessayer</a>');
  expect(fr).not.toContain('c-qr');
  expect(await rendre('en')).toContain('href="/en/qr/k/tkc/wa">Try again</a>');
});

test('publié : métadonnées au nom du contenu, jamais indexées', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: LIEN.titre,
    alternates: { canonical: 'https://fbse.bj/qr/k/tkc/wa' },
    robots: { index: false, follow: false },
  });
});

test.each(['introuvable', 'supprime', 'indisponible'] as const)(
  '%s : métadonnées non indexées, sans nom de contenu',
  async (etat) => {
    vi.mocked(lireLienService).mockResolvedValue({ etat });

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
