// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { proxy } from '@/proxy';
import Erreur from '../error';
import Introuvable from '../not-found';
import Reste from './page';

const next = vi.hoisted(() => ({ chemin: '/', refresh: vi.fn() }));

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  usePathname: () => next.chemin,
  useRouter: () => ({ refresh: next.refresh }),
}));

beforeEach(() => {
  next.chemin = '/';
});

afterEach(() => {
  cleanup();
  next.refresh.mockReset();
  vi.unstubAllEnvs();
});

test.each([
  ['/en/inconnu', 'Page not found', 'Back to home', '/en'],
  ['/fr/inconnu', 'Page introuvable', 'Retour à l’accueil', '/'],
  ['/inconnu', 'Page introuvable', 'Retour à l’accueil', '/'],
])('404 sur %s', (chemin, titre, accueil, adresse) => {
  next.chemin = chemin;

  const rendu = render(<Introuvable />);

  expect(rendu.getByRole('heading', { level: 1 }).textContent).toBe(titre);
  expect(rendu.getByRole('link', { name: accueil }).getAttribute('href')).toBe(adresse);
  expect(rendu.getByRole('main')).toBeTruthy();
  expect(document.title).toBe(`${titre} — FBSE`);
});

const panne = Object.assign(new Error('SECRET-123'), { digest: 'SECRET-123', stack: 'SECRET-123' });

test.each([
  ['/x', 'Une erreur est survenue', 'Réessayer'],
  ['/en/x', 'Something went wrong', 'Try again'],
])('la page d’erreur n’affiche ni message, ni pile, ni digest (%s)', (chemin, titre, bouton) => {
  next.chemin = chemin;

  const rendu = render(<Erreur error={panne} reset={() => {}} />);

  expect(rendu.getByRole('heading', { level: 1 }).textContent).toBe(titre);
  expect(rendu.getByRole('button', { name: bouton })).toBeTruthy();
  expect(document.body.innerHTML).not.toContain('SECRET-123');
});

test('Réessayer relance le rendu du serveur et réinitialise', () => {
  const reset = vi.fn();
  const rendu = render(<Erreur error={panne} reset={reset} />);

  fireEvent.click(rendu.getByRole('button', { name: 'Réessayer' }));

  expect(next.refresh).toHaveBeenCalledOnce();
  expect(reset).toHaveBeenCalledOnce();
});

test('[...reste] appelle notFound', () => {
  expect(() => Reste()).toThrow(expect.objectContaining({ digest: 'NEXT_HTTP_ERROR_FALLBACK;404' }));
});

// Cette route attrape tout : elle ne doit pas rouvrir les démonstrations, que le proxy ferme avant le rendu
test.each(['/demo', '/demo/inconnu', '/demo/composants/inconnu', '/en/demo/inconnu', '/fr/demo/inconnu'])(
  'en production, %s reste fermé par le proxy',
  (chemin) => {
    vi.stubEnv('FBSE_ENV', 'production');

    const reponse = proxy(new NextRequest(`http://fbse.bj${chemin}`));

    expect(reponse.status).toBe(404);
    expect(reponse.headers.get('x-middleware-rewrite')).toBeNull();
  },
);
