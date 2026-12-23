import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ETAT_INITIAL } from '@/composants/Form/etat';
import { envoyerDemo } from './actions';

const SECRET = 'motdepasse-factice';
const piece = new File(['%PDF'], 'piece-factice.pdf', { type: 'application/pdf' });

function donnees(champs: Record<string, string | Blob>): FormData {
  const formulaire = new FormData();
  for (const [nom, valeur] of Object.entries(champs)) formulaire.append(nom, valeur);
  return formulaire;
}

const COMPLET = {
  langue: 'fr',
  sujet: 'presse',
  nom: 'Afi',
  email: 'afi@example.org',
  date: '2027-03-14',
  motDePasse: SECRET,
  mode: 'en-ligne',
  message: 'Nous voulons organiser un tournoi.',
  consentement: 'on',
  piece,
};

beforeEach(() => {
  vi.stubEnv('FBSE_ENV', 'local');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test('un refus ne renvoie ni mot de passe ni fichier', async () => {
  const etat = await envoyerDemo(ETAT_INITIAL, donnees({ ...COMPLET, email: 'faux' }));

  expect(etat.statut).toBe('refuse');
  expect(etat.erreurs).toEqual([{ champ: 'email', message: 'Adresse email invalide' }]);
  expect(etat.valeurs).toMatchObject({ nom: 'Afi', email: 'faux', sujet: 'presse', alertes: '' });
  expect(etat.valeurs).not.toHaveProperty('motDePasse');
  expect(etat.valeurs).not.toHaveProperty('piece');
  expect(etat.valeurs).not.toHaveProperty('langue');
  expect(JSON.stringify(etat)).not.toContain(SECRET);
});

test('un refus en anglais a des messages anglais', async () => {
  const etat = await envoyerDemo(ETAT_INITIAL, donnees({ ...COMPLET, langue: 'en', email: 'faux' }));

  expect(etat.erreurs).toEqual([{ champ: 'email', message: 'Invalid email address' }]);
});

test.each(['de', ''])('une langue inconnue (« %s ») retombe sur le français', async (langue) => {
  const etat = await envoyerDemo(ETAT_INITIAL, donnees({ ...COMPLET, langue, email: 'faux' }));

  expect(etat.erreurs).toEqual([{ champ: 'email', message: 'Adresse email invalide' }]);
});

test('un envoi accepté ne renvoie aucune valeur', async () => {
  const etat = await envoyerDemo(ETAT_INITIAL, donnees(COMPLET));

  expect(etat).toEqual({ statut: 'accepte', envoi: 1, erreurs: [], valeurs: {} });
});

test.each(['production', ''])('en production (FBSE_ENV « %s ») l’action répond 404', async (environnement) => {
  vi.stubEnv('FBSE_ENV', environnement);

  await expect(envoyerDemo(ETAT_INITIAL, donnees(COMPLET))).rejects.toMatchObject({
    digest: 'NEXT_HTTP_ERROR_FALLBACK;404',
  });
});
