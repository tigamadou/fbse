import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ETAT_CONTACT } from '@/composants/ContactForm/etat';
import { envoyerLimite, envoyerPanne, envoyerSucces } from './actions';

beforeEach(() => {
  vi.stubEnv('FBSE_ENV', 'local');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

function formulaire(): FormData {
  const donnees = new FormData();
  donnees.set('nom', 'Afi');
  donnees.set('courriel', 'afi@example.org');
  return donnees;
}

test('succès : une référence fictive et l’adresse saisie', async () => {
  expect(await envoyerSucces(ETAT_CONTACT, formulaire())).toMatchObject({
    statut: 'accepte',
    reference: 'FBSE-2612-DEMO00',
    courriel: 'afi@example.org',
  });
  expect((await envoyerSucces(ETAT_CONTACT, new FormData())).courriel).toBe('');
});

test.each([
  ['panne', envoyerPanne],
  ['limite', envoyerLimite],
])('%s : la saisie est rendue', async (blocage, action) => {
  expect(await action(ETAT_CONTACT, formulaire())).toMatchObject({
    statut: 'refuse',
    blocage,
    valeurs: { nom: 'Afi', courriel: 'afi@example.org' },
  });
});

test.each([envoyerSucces, envoyerPanne, envoyerLimite])('en production, 404', async (action) => {
  vi.stubEnv('FBSE_ENV', 'production');

  await expect(action(ETAT_CONTACT, formulaire())).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});
