import { afterEach, expect, test, vi } from 'vitest';
import Layout, { dynamic, metadata } from './layout';

const introuvable = expect.objectContaining({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' });
const ouvrir = () => Layout({ children: 'démonstration' });

afterEach(() => {
  vi.unstubAllEnvs();
});

test('404 quand FBSE_ENV est absente', () => {
  vi.stubEnv('FBSE_ENV', undefined);

  expect(ouvrir).toThrow(introuvable);
});

test('404 en production', () => {
  vi.stubEnv('FBSE_ENV', 'production');

  expect(ouvrir).toThrow(introuvable);
});

test('rend les enfants en local', () => {
  vi.stubEnv('FBSE_ENV', 'local');

  expect(ouvrir()).toBe('démonstration');
});

test('le même module répond différemment quand la variable change', () => {
  vi.stubEnv('FBSE_ENV', 'local');
  expect(ouvrir()).toBe('démonstration');

  vi.stubEnv('FBSE_ENV', 'production');
  expect(ouvrir).toThrow(introuvable);
});

test('la porte est évaluée à chaque requête et non indexée', () => {
  expect(dynamic).toBe('force-dynamic');
  expect(metadata.robots).toEqual({ index: false, follow: false });
});
