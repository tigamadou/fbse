import type { ErreurChamp } from '@/composants/Form/etat';
import type { Traduction } from '@/i18n/dictionnaire';
import type formulaires from '@/i18n/dictionnaires/formulaires.fr';

export type TextesErreurs = Traduction<typeof formulaires>['erreurs'];

export const SUJETS = ['partenariat', 'presse'] as const;
export const MODES = ['en-ligne', 'sur-place'] as const;

/** Champs rendus à la personne après un refus : ni le mot de passe ni le fichier. */
export const CONSERVABLES = [
  'sujet',
  'nom',
  'email',
  'telephone',
  'participants',
  'date',
  'mode',
  'message',
  'alertes',
  'consentement',
] as const;

export const LONGUEUR_EMAIL = 254;
const TAILLE_PIECE = 512_000;
const TYPES_PIECE = ['image/png', 'image/jpeg', 'application/pdf'];

function dateReelle(valeur: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return false;
  const date = new Date(`${valeur}T00:00:00Z`);
  // « 2027-02-30 » est lu comme le 2 mars
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(valeur);
}

/** Erreurs de saisie, dans l'ordre des champs du formulaire. */
export function valider(donnees: FormData, textes: TextesErreurs): ErreurChamp[] {
  const erreurs: ErreurChamp[] = [];
  const exiger = (champ: string, valide: boolean, message: string) => {
    if (!valide) erreurs.push({ champ, message });
  };
  const texte = (champ: string): string => {
    const valeur = donnees.get(champ);
    return typeof valeur === 'string' ? valeur : '';
  };

  exiger('sujet', (SUJETS as readonly string[]).includes(texte('sujet')), textes.sujet);
  const nom = texte('nom').trim();
  exiger('nom', nom !== '', textes.nom);
  exiger('nom', nom.length <= 80, textes.nomLong);
  const email = texte('email');
  // La longueur d'abord : une expression ne s'évalue jamais sur une saisie sans borne
  exiger('email', email.length <= LONGUEUR_EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), textes.email);
  exiger('telephone', /^(\+?[0-9 ]{8,20})?$/.test(texte('telephone')), textes.telephone);
  const participants = texte('participants');
  exiger(
    'participants',
    participants === '' || (/^\d+$/.test(participants) && Number(participants) >= 2 && Number(participants) <= 256),
    textes.participants,
  );
  exiger('date', dateReelle(texte('date')), textes.date);
  exiger('motDePasse', texte('motDePasse').length >= 8, textes.motDePasse);
  exiger('mode', (MODES as readonly string[]).includes(texte('mode')), textes.mode);
  const message = texte('message').replaceAll('\r\n', '\n').trim();
  exiger('message', message.length >= 20, textes.messageCourt);
  exiger('message', message.length <= 2000, textes.messageLong);

  const piece = donnees.get('piece');
  // Sans fichier choisi, le navigateur en envoie un de taille nulle
  if (piece instanceof File && piece.size > 0) {
    if (piece.size > TAILLE_PIECE) exiger('piece', false, textes.pieceTaille);
    else exiger('piece', TYPES_PIECE.includes(piece.type), textes.pieceType);
  }

  exiger('consentement', texte('consentement') === 'on', textes.consentement);
  return erreurs;
}
