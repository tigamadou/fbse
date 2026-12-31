// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useRafraichi } from './useRafraichi';

type Donnees = { n: number } | null;
type Options = { initial?: Donnees; source?: string; actif?: boolean };

const appels: { adresse: string; options: RequestInit }[] = [];
let reponses: (() => Promise<Response>)[] = [];
let recharger: ReturnType<typeof vi.fn>;
let visibilite: DocumentVisibilityState;

const json =
  (n: number, etag = `"v${n}"`) =>
  () =>
    Promise.resolve(new Response(JSON.stringify({ n }), { status: 200, headers: { ETag: etag } }));
const statut = (code: number) => () => Promise.resolve(new Response(null, { status: code }));
const horsReseau = () => Promise.reject(new TypeError('réseau'));
/** Ne répond jamais : seul l'abandon la termine. */
const muette = () =>
  new Promise<Response>((_, rejeter) => {
    appels.at(-1)!.options.signal!.addEventListener('abort', () => rejeter(new Error('abandon')));
  });

const attendre = (secondes: number) => act(() => vi.advanceTimersByTimeAsync(secondes * 1000));
const rendre = (options: Options = {}) =>
  renderHook(
    ({ initial = { n: 0 }, source = '/api/a', actif = true }: Options) => useRafraichi(initial, source, actif),
    { initialProps: options },
  );
const voir = async (etat: DocumentVisibilityState) => {
  visibilite = etat;
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  appels.length = 0;
  reponses = [];
  visibilite = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibilite);
  recharger = vi.fn();
  vi.stubGlobal('location', { reload: recharger });
  vi.stubGlobal('fetch', (adresse: string, options: RequestInit) => {
    appels.push({ adresse, options });
    return (reponses.shift() ?? statut(304))();
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('aucune demande au montage, la première après 30 s', async () => {
  reponses = [json(1)];
  const { result } = rendre();

  await attendre(29);
  expect(appels).toHaveLength(0);
  await attendre(1);
  expect(appels).toMatchObject([{ adresse: '/api/a', options: { cache: 'no-store', headers: {} } }]);
  expect(result.current).toEqual({ donnees: { n: 1 }, retard: false });
});

test('renvoie l’ETag reçu', async () => {
  reponses = [json(1, 'W/"abc"')];
  rendre();

  await attendre(60);
  expect(appels[1]!.options.headers).toEqual({ 'If-None-Match': 'W/"abc"' });
});

test('même référence sur un 304', async () => {
  const initial = { n: 0 };
  const { result } = rendre({ initial });

  await attendre(30);
  expect(appels).toHaveLength(1);
  expect(result.current.donnees).toBe(initial);
});

test('une réponse sans ETag n’en renvoie aucun', async () => {
  reponses = [() => Promise.resolve(new Response('{"n":1}'))];
  rendre();

  await attendre(60);
  expect(appels[1]!.options.headers).toEqual({});
});

test('initial nul', async () => {
  reponses = [json(1)];
  const { result } = rendre({ initial: null });

  expect(result.current.donnees).toBeNull();
  await attendre(30);
  expect(result.current.donnees).toEqual({ n: 1 });
});

test('ralentit puis revient à 30 s', async () => {
  reponses = [horsReseau, statut(500), horsReseau, json(1)];
  rendre();

  await attendre(30);
  expect(appels).toHaveLength(1);
  await attendre(59);
  expect(appels).toHaveLength(1);
  await attendre(1);
  expect(appels).toHaveLength(2);
  await attendre(120);
  expect(appels).toHaveLength(3);
  await attendre(120);
  expect(appels).toHaveLength(4);
  await attendre(30);
  expect(appels).toHaveLength(5);
});

test.each([
  ['hors réseau', horsReseau],
  ['autre statut', statut(500)],
  ['JSON illisible', () => Promise.resolve(new Response('<html>'))],
  ['sans réponse en 10 s', muette],
])('retard, données gardées : %s', async (_, echec) => {
  const initial = { n: 0 };
  reponses = [echec, statut(304)];
  const { result } = rendre({ initial });

  await attendre(40);
  expect(result.current).toEqual({ donnees: initial, retard: true });
  expect(result.current.donnees).toBe(initial);
  await attendre(60);
  expect(result.current.retard).toBe(false);
  expect(result.current.donnees).toBe(initial);
});

test('ne demande rien onglet caché, redemande aussitôt au retour', async () => {
  rendre();

  await voir('hidden');
  await attendre(300);
  expect(appels).toHaveLength(0);
  await voir('visible');
  expect(appels).toHaveLength(1);
});

test('redemande au retour du réseau, une seule requête à la fois', async () => {
  reponses = [muette];
  rendre();

  await act(async () => {
    window.dispatchEvent(new Event('online'));
  });
  await act(async () => {
    window.dispatchEvent(new Event('online'));
  });
  expect(appels).toHaveLength(1);
});

test('ne demande rien inactif', async () => {
  rendre({ actif: false });

  await voir('visible');
  await attendre(300);
  expect(appels).toHaveLength(0);
});

test('s’arrête quand actif devient faux, sans perdre les données', async () => {
  reponses = [json(1)];
  const { result, rerender } = rendre();

  await attendre(30);
  rerender({ actif: false });
  await attendre(300);
  expect(appels).toHaveLength(1);
  expect(result.current.donnees).toEqual({ n: 1 });
});

test('un nouvel initial ne remet rien à zéro', async () => {
  reponses = [json(1)];
  const { result, rerender } = rendre();

  await attendre(30);
  rerender({ initial: { n: 9 } });
  expect(result.current.donnees).toEqual({ n: 1 });
});

test('oublie l’ancienne source et abandonne sa requête', async () => {
  let repondre!: (reponse: Response) => void;
  reponses = [json(1), () => new Promise<Response>((r) => (repondre = r))];
  const { result, rerender } = rendre();

  await attendre(60);
  rerender({ source: '/api/b', initial: { n: 5 } });
  expect(result.current).toEqual({ donnees: { n: 5 }, retard: false });
  expect(appels[1]!.options.signal!.aborted).toBe(true);
  await act(async () => repondre(new Response('{"n":2}')));
  expect(result.current.donnees).toEqual({ n: 5 });
  await attendre(30);
  expect(appels[2]).toMatchObject({ adresse: '/api/b', options: { headers: {} } });
});

test.each([404, 410])('recharge sur %i, une fois', async (code) => {
  reponses = [statut(code)];
  rendre();

  await attendre(300);
  await voir('visible');
  expect(recharger).toHaveBeenCalledTimes(1);
  expect(appels).toHaveLength(1);
});

test('rien au démontage', async () => {
  reponses = [muette];
  const { unmount } = rendre();

  await attendre(30);
  unmount();
  await attendre(300);
  await voir('visible');
  expect(appels).toHaveLength(1);
  expect(appels[0]!.options.signal!.aborted).toBe(true);
});

test('après un échec, un 304 ramène le rythme à 30 s', async () => {
  reponses = [horsReseau, statut(304)];
  rendre();

  await attendre(90);
  expect(appels).toHaveLength(2);
  await attendre(29);
  expect(appels).toHaveLength(2);
  await attendre(1);
  expect(appels).toHaveLength(3);
});

test('la requête n’est abandonnée qu’au bout de 10 s', async () => {
  reponses = [muette];
  const { result } = rendre();

  await attendre(39);
  expect(result.current.retard).toBe(false);
  expect(appels[0]!.options.signal!.aborted).toBe(false);
  await attendre(1);
  expect(result.current.retard).toBe(true);
  expect(appels[0]!.options.signal!.aborted).toBe(true);
});
