import { expect, test } from 'vitest';
import { accepter, ETAT_INITIAL, lireValeurs, refuser } from './etat';

function donnees(champs: Record<string, string | Blob>): FormData {
  const formulaire = new FormData();
  for (const [nom, valeur] of Object.entries(champs)) formulaire.append(nom, valeur);
  return formulaire;
}

test('un nom hors liste n’est pas conservé', () => {
  const valeurs = lireValeurs(donnees({ nom: 'Afi', motDePasse: 'secret-factice' }), ['nom']);

  expect(valeurs).toEqual({ nom: 'Afi' });
});

test('une case décochée vaut une chaîne vide', () => {
  expect(lireValeurs(donnees({}), ['alertes'])).toEqual({ alertes: '' });
});

test('un fichier n’est jamais conservé', () => {
  const valeurs = lireValeurs(donnees({ piece: new File(['x'], 'piece.pdf') }), ['piece']);

  expect(valeurs).toEqual({ piece: '' });
});

test('les fins de ligne CRLF sont normalisées', () => {
  expect(lireValeurs(donnees({ message: 'un\r\ndeux\r\ntrois' }), ['message'])).toEqual({
    message: 'un\ndeux\ntrois',
  });
});

test('refuser et accepter incrémentent l’envoi', () => {
  const erreurs = [{ champ: 'nom', message: 'Indiquez votre nom' }];
  const refus = refuser(ETAT_INITIAL, erreurs, { nom: '' });

  expect(refus).toEqual({ statut: 'refuse', envoi: 1, erreurs, valeurs: { nom: '' } });
  expect(accepter(refus).envoi).toBe(2);
});

test('un envoi accepté ne garde aucune valeur', () => {
  const refus = refuser(ETAT_INITIAL, [{ champ: 'nom', message: 'x' }], { nom: 'Afi' });

  expect(accepter(refus)).toEqual({ statut: 'accepte', envoi: 2, erreurs: [], valeurs: {} });
});
