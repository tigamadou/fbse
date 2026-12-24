import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { qrSvg } from '@/qr/generer';
import { GET } from './route';

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj/');
});
afterEach(() => {
  vi.unstubAllEnvs();
});

test('rend le SVG de la page, en pièce jointe nommée fbse-contact.svg', async () => {
  const reponse = GET();

  expect(reponse.status).toBe(200);
  expect(Object.fromEntries(reponse.headers)).toEqual({
    'content-type': 'image/svg+xml; charset=utf-8',
    'content-disposition': 'attachment; filename="fbse-contact.svg"',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  expect(await reponse.text()).toBe(qrSvg('https://fbse.bj/contact'));
});
