// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { proxy } from '@/proxy';
import Erreur from './error';
import Introuvable from './not-found';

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
  ['/en/inconnu', 'Page not found', 'This page does not exist or has been moved'],
  ['/fr/inconnu', 'Page introuvable', 'Cette page n’existe pas ou a été déplacée'],
  ['/inconnu', 'Page introuvable', 'Cette page n’existe pas ou a été déplacée'],
])('404 sur %s', (chemin, titre, h1) => {
  next.chemin = chemin;

  const rendu = render(<Introuvable />);

  expect(rendu.getByRole('heading', { level: 1 }).textContent).toBe(h1);
  expect(rendu.queryByRole('link', { name: /Retour à l’accueil|Back to home/ })).toBeNull();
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
  expect(document.title).toBe(`${titre} — FBSE`);
  expect(document.body.innerHTML).not.toContain('SECRET-123');
});

test('Réessayer relance le rendu du serveur et réinitialise', () => {
  const reset = vi.fn();
  const rendu = render(<Erreur error={panne} reset={reset} />);

  fireEvent.click(rendu.getByRole('button', { name: 'Réessayer' }));

  expect(next.refresh).toHaveBeenCalledOnce();
  expect(reset).toHaveBeenCalledOnce();
});

test.each(['/demo', '/demo/inconnu', '/demo/composants/inconnu', '/en/demo/inconnu', '/fr/demo/inconnu'])(
  'en production, %s reste fermé par le proxy',
  async (chemin) => {
    vi.stubEnv('FBSE_ENV', 'production');

    const reponse = await proxy(new NextRequest(`http://fbse.bj${chemin}`));

    expect(reponse.status).toBe(404);
    expect(reponse.headers.get('x-middleware-rewrite')).toBeNull();
  },
);
