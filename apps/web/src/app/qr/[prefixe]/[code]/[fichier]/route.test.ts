import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { lireLienService, type LectureLien } from '@/api/liens';
import { qrSvg } from '@/qr/generer';
import { GET } from './route';

vi.mock('@/api/liens', () => ({ lireLienService: vi.fn() }));

const OK: LectureLien = {
  etat: 'ok',
  lien: {
    prefixe: 'k',
    code: 'tkc',
    adresse_courte: 'https://fbse.bj/k/tkc/wa',
    page: '/communautes/tekken-cotonou',
    titre: 'Tekken Cotonou',
    surtitre: 'WhatsApp',
    langue: 'fr',
    service: { cle: 'wa', nom: 'WhatsApp' },
  },
};

const demander = (prefixe: string, code: string, fichier: string) =>
  GET(new Request(`https://fbse.bj/qr/${prefixe}/${code}/${fichier}`), {
    params: Promise.resolve({ prefixe, code, fichier }),
  });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.mocked(lireLienService).mockReset().mockResolvedValue(OK);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('svg : type, nom de fichier, QR de l’adresse à trois parties', async () => {
  const reponse = await demander('k', 'tkc', 'wa.svg');

  expect(reponse.status).toBe(200);
  expect(reponse.headers.get('content-type')).toBe('image/svg+xml; charset=utf-8');
  expect(reponse.headers.get('content-disposition')).toBe('attachment; filename="fbse-k-tkc-wa.svg"');
  expect(reponse.headers.get('cache-control')).toBe('no-store');
  expect(reponse.headers.get('x-content-type-options')).toBe('nosniff');
  expect(await reponse.text()).toBe(qrSvg('https://fbse.bj/k/tkc/wa'));
  expect(lireLienService).toHaveBeenCalledWith('k', 'tkc', 'wa', 'fr');
});

test('png : signature et largeur de 1024 px', async () => {
  const reponse = await demander('k', 'tkc', 'wa.png');
  const octets = Buffer.from(await reponse.arrayBuffer());

  expect(reponse.status).toBe(200);
  expect(reponse.headers.get('content-type')).toBe('image/png');
  expect(reponse.headers.get('content-disposition')).toBe('attachment; filename="fbse-k-tkc-wa.png"');
  expect(octets.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(octets.readUInt32BE(16)).toBe(1024);
});

test('majuscules : le nom suit le lien, en minuscules', async () => {
  const reponse = await demander('K', 'TKC', 'WA.svg');

  expect(reponse.status).toBe(200);
  expect(reponse.headers.get('content-disposition')).toBe('attachment; filename="fbse-k-tkc-wa.svg"');
});

test.each([
  ['k', 'tkc', 'wa'],
  ['k', 'tkc', 'wa.gif'],
  ['k', 'tkc', 'w.svg'],
  ['k', 'tkc', 'wap.svg'],
  ['k', 'tkc', 'wa.svg.png'],
  ['k', 'a', 'wa.svg'],
  ['kk', 'tkc', 'wa.svg'],
])('%s/%s/%s : 404 sans appeler l’API', async (prefixe, code, fichier) => {
  const reponse = await demander(prefixe, code, fichier);

  expect(reponse.status).toBe(404);
  expect(reponse.headers.get('content-type')).toBe('text/plain; charset=utf-8');
  expect(lireLienService).not.toHaveBeenCalled();
});

test.each([
  ['introuvable', 404],
  ['supprime', 410],
  ['indisponible', 503],
] as const)('lien %s : %i, ni fichier ni nom de contenu', async (etat, statut) => {
  vi.mocked(lireLienService).mockResolvedValue({ etat });

  for (const fichier of ['wa.svg', 'wa.png']) {
    const reponse = await demander('k', 'tkc', fichier);

    expect(reponse.status).toBe(statut);
    expect(reponse.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(reponse.headers.get('content-disposition')).toBeNull();
    expect(reponse.headers.get('cache-control')).toBe('no-store');
    expect(reponse.headers.get('x-content-type-options')).toBe('nosniff');
    expect(await reponse.text()).not.toContain('Tekken');
  }
});
