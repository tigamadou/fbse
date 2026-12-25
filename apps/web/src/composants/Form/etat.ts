/** `champ` est le `nom` d'un `Field`. */
export type ErreurChamp = { champ: string; message: string };

export type EtatFormulaire = {
  statut: 'initial' | 'refuse' | 'accepte';
  envoi: number;
  erreurs: ErreurChamp[];
  valeurs: Record<string, string>;
  /** Posé par le navigateur : l'appel de l'action a échoué, l'envoi n'est pas confirmé. */
  panne?: boolean;
};

export const ETAT_INITIAL: EtatFormulaire = { statut: 'initial', envoi: 0, erreurs: [], valeurs: {} };

/**
 * Valeurs à rendre à la personne après un refus. Liste blanche : un mot de passe n'y figure jamais.
 * Un nom absent (case décochée) vaut `''`, pour qu'un défaut `?? 'on'` ne la recoche pas.
 */
export function lireValeurs(donnees: FormData, conservables: readonly string[]): Record<string, string> {
  return Object.fromEntries(
    conservables.map((nom) => {
      const valeur = donnees.get(nom);
      // Le serveur compterait sinon plus de caractères que `maxLength` dans le navigateur
      return [nom, typeof valeur === 'string' ? valeur.replaceAll('\r\n', '\n') : ''];
    }),
  );
}

export function refuser(
  precedent: EtatFormulaire,
  erreurs: ErreurChamp[],
  valeurs: Record<string, string>,
): EtatFormulaire {
  return { statut: 'refuse', envoi: precedent.envoi + 1, erreurs, valeurs };
}

export function accepter(precedent: EtatFormulaire): EtatFormulaire {
  return { statut: 'accepte', envoi: precedent.envoi + 1, erreurs: [], valeurs: {} };
}
