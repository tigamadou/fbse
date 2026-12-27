import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { lireLien, type LectureLien } from '@/api/liens';
import { qrSvg } from '@/qr/generer';
import { GET } from './route';

vi.mock('@/api/liens', () => ({ lireLien: vi.fn() }));

const OK: LectureLien = {
  etat: 'ok',
  lien: {
    prefixe: 't',
    code: 'otk3',
    adresse_courte: 'https://fbse.bj/t/otk3',
    page: '/tournois/open',
    titre: 'Open National Tekken 8',
    surtitre: 'Tournoi · Tekken 8',
    langue: 'fr',
  },
};

const demander = (prefixe: string, fichier: string) =>
  GET(new Request(`https://fbse.bj/qr/${prefixe}/${fichier}`), {
    params: Promise.resolve({ prefixe, code: fichier }),
  });

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
  vi.mocked(lireLien).mockReset().mockResolvedValue(OK);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('svg : type, nom de fichier, QR de l’adresse complète', async () => {
  const reponse = await demander('t', 'otk3.svg');

  expect(reponse.status).toBe(200);
  expect(reponse.headers.get('content-type')).toBe('image/svg+xml; charset=utf-8');
  expect(reponse.headers.get('content-disposition')).toBe('attachment; filename="fbse-t-otk3.svg"');
  expect(reponse.headers.get('cache-control')).toBe('no-store');
  expect(reponse.headers.get('x-content-type-options')).toBe('nosniff');
  expect(await reponse.text()).toBe(qrSvg('https://fbse.bj/t/otk3'));
  expect(lireLien).toHaveBeenCalledWith('t', 'otk3', 'fr');
});

test('png : signature et largeur de 1024 px', async () => {
  const reponse = await demander('t', 'otk3.png');
  const octets = Buffer.from(await reponse.arrayBuffer());

  expect(reponse.status).toBe(200);
  expect(reponse.headers.get('content-type')).toBe('image/png');
  expect(reponse.headers.get('content-disposition')).toBe('attachment; filename="fbse-t-otk3.png"');
  expect(octets.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(octets.readUInt32BE(16)).toBe(1024);
});

test('code tapé en majuscules : le nom suit le lien, en minuscules', async () => {
  const reponse = await demander('T', 'OTK3.svg');

  expect(reponse.status).toBe(200);
  expect(reponse.headers.get('content-disposition')).toBe('attachment; filename="fbse-t-otk3.svg"');
});

test.each([
  ['t', 'otk3.gif'],
  ['t', 'otk3'],
  ['t', 'a.svg'],
  ['t', `${'a'.repeat(17)}.svg`],
  ['t', 'otk3.svg.png'],
  ['t', '...svg'],
  ['tt', 'otk3.svg'],
  ['1', 'otk3.svg'],
])('%s/%s : 404 sans appeler l’API', async (prefixe, fichier) => {
  const reponse = await demander(prefixe, fichier);

  expect(reponse.status).toBe(404);
  expect(reponse.headers.get('content-type')).toBe('text/plain; charset=utf-8');
  expect(lireLien).not.toHaveBeenCalled();
});

test.each([
  ['introuvable', 404],
  ['supprime', 410],
  ['indisponible', 503],
] as const)('lien %s : %i, ni fichier ni nom de contenu', async (etat, statut) => {
  vi.mocked(lireLien).mockResolvedValue({ etat });

  for (const fichier of ['otk3.svg', 'otk3.png']) {
    const reponse = await demander('t', fichier);

    expect(reponse.status).toBe(statut);
    expect(reponse.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(reponse.headers.get('content-disposition')).toBeNull();
    expect(reponse.headers.get('cache-control')).toBe('no-store');
    expect(reponse.headers.get('x-content-type-options')).toBe('nosniff');
    expect(await reponse.text()).not.toContain('Open National');
  }
});
