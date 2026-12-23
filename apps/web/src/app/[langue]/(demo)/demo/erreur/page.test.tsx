import { NextRequest } from 'next/server';
import { afterEach, expect, test, vi } from 'vitest';
import { proxy } from '@/proxy';
import Page, { dynamic } from './page';

const params = (langue: string) => Promise.resolve({ langue });

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each(['fr', 'en'])('lève une erreur à l’affichage (%s)', async (langue) => {
  await expect(Page({ params: params(langue) })).rejects.toThrow('SECRET-DE-DEMONSTRATION');
});

test('elle est rendue à la requête, jamais à la compilation', () => {
  expect(dynamic).toBe('force-dynamic');
});

test('une langue inconnue répond 404', async () => {
  await expect(Page({ params: params('de') })).rejects.toMatchObject({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
});

test.each(['/demo/erreur', '/en/demo/erreur', '/fr/demo/erreur', '/demo/erreur.rsc', '/en/demo/erreur?_rsc=1'])(
  'en production, %s répond 404 par la porte du proxy, avant tout rendu',
  async (chemin) => {
    vi.stubEnv('FBSE_ENV', 'production');

    const reponse = await proxy(new NextRequest(`http://fbse.bj${chemin}`));

    expect(reponse.status).toBe(404);
    expect(reponse.headers.get('x-middleware-rewrite')).toBeNull();
    expect(reponse.headers.get('x-middleware-next')).toBeNull();
  },
);
