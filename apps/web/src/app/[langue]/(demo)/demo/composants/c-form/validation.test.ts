import { describe, expect, test } from 'vitest';
import formulaires from '@/i18n/dictionnaires/formulaires.fr';
import { CONSERVABLES, valider } from './validation';

const { erreurs } = formulaires;

const COMPLET: Record<string, string | Blob> = {
  sujet: 'partenariat',
  nom: 'Afi',
  email: 'afi@example.org',
  telephone: '+229 01 00 00 00 00',
  participants: '16',
  date: '2027-03-14',
  motDePasse: 'motdepasse',
  mode: 'en-ligne',
  message: 'Nous voulons organiser un tournoi.',
  piece: new File(['%PDF'], 'piece.pdf', { type: 'application/pdf' }),
  alertes: 'on',
  consentement: 'on',
};

function donnees(champs: Record<string, string | Blob>): FormData {
  const formulaire = new FormData();
  for (const [nom, valeur] of Object.entries(champs)) formulaire.append(nom, valeur);
  return formulaire;
}

const fichier = (taille: number, type = 'application/pdf') => new File([new Uint8Array(taille)], 'piece', { type });
const erreursDe = (champ: string, valeur: string | Blob) => valider(donnees({ ...COMPLET, [champ]: valeur }), erreurs);

test('un envoi vide signale les champs obligatoires dans l’ordre du formulaire', () => {
  expect(valider(new FormData(), erreurs)).toEqual([
    { champ: 'sujet', message: erreurs.sujet },
    { champ: 'nom', message: erreurs.nom },
    { champ: 'email', message: erreurs.email },
    { champ: 'date', message: erreurs.date },
    { champ: 'motDePasse', message: erreurs.motDePasse },
    { champ: 'mode', message: erreurs.mode },
    { champ: 'message', message: erreurs.messageCourt },
    { champ: 'consentement', message: erreurs.consentement },
  ]);
});

test('les champs facultatifs vides passent', () => {
  // Sans JavaScript comme avec, un champ fichier vide envoie un fichier de taille nulle
  const sans = donnees({ ...COMPLET, telephone: '', participants: '', alertes: '', piece: fichier(0, '') });

  expect(valider(sans, erreurs)).toEqual([]);
});

test('un envoi complet n’a aucune erreur', () => {
  expect(valider(donnees(COMPLET), erreurs)).toEqual([]);
});

describe('cas limites', () => {
  test.each<[string, string | Blob, string | null]>([
    ['sujet', 'inconnu', erreurs.sujet],
    ['sujet', 'presse', null],
    ['nom', '   ', erreurs.nom],
    ['nom', 'a'.repeat(80), null],
    ['nom', ` ${'a'.repeat(80)} `, null],
    ['nom', 'a'.repeat(81), erreurs.nomLong],
    ['nom', fichier(1), erreurs.nom],
    ['email', 'afi@example', erreurs.email],
    ['email', 'afi example@example.org', erreurs.email],
    ['email', 'afi@@example.org', erreurs.email],
    ['email', 'afi@mail@example.org', erreurs.email],
    // 254 caractères au plus : la borne passe avant l'expression, qu'une saisie sans limite bloquerait
    ['email', `${'a'.repeat(242)}@example.org`, null],
    ['email', `${'a'.repeat(243)}@example.org`, erreurs.email],
    ['telephone', '1234567', erreurs.telephone],
    ['telephone', '12345678', null],
    ['telephone', '1'.repeat(21), erreurs.telephone],
    ['telephone', '01-00-00-00', erreurs.telephone],
    ['participants', '1', erreurs.participants],
    ['participants', '2', null],
    ['participants', '256', null],
    ['participants', '257', erreurs.participants],
    ['participants', '2.5', erreurs.participants],
    ['date', '2027-02-30', erreurs.date],
    ['date', '2027-13-01', erreurs.date],
    ['date', '14/03/2027', erreurs.date],
    ['date', '2028-02-29', null],
    ['motDePasse', '1234567', erreurs.motDePasse],
    ['motDePasse', '12345678', null],
    ['mode', 'ailleurs', erreurs.mode],
    ['mode', 'sur-place', null],
    ['message', 'a'.repeat(19), erreurs.messageCourt],
    ['message', ` ${'a'.repeat(19)} `, erreurs.messageCourt],
    ['message', 'a'.repeat(20), null],
    ['message', 'a'.repeat(2000), null],
    ['message', 'a'.repeat(2001), erreurs.messageLong],
    // 2000 caractères dans le navigateur : la fin de ligne n'en compte qu'un
    ['message', `${'a'.repeat(999)}\r\n${'a'.repeat(1000)}`, null],
    ['piece', fichier(512_000), null],
    ['piece', fichier(512_001), erreurs.pieceTaille],
    ['piece', fichier(10, 'image/png'), null],
    ['piece', fichier(10, 'image/jpeg'), null],
    ['piece', fichier(10, 'image/svg+xml'), erreurs.pieceType],
    ['consentement', 'non', erreurs.consentement],
  ])('%s = %o', (champ, valeur, message) => {
    expect(erreursDe(champ, valeur)).toEqual(message === null ? [] : [{ champ, message }]);
  });
});

test('ni le mot de passe ni le fichier ne sont conservables', () => {
  expect([...CONSERVABLES].sort()).toEqual(
    Object.keys(COMPLET)
      .filter((nom) => nom !== 'motDePasse' && nom !== 'piece')
      .sort(),
  );
});
