import { unstable_rethrow } from 'next/navigation';
import { useActionState, useSyncExternalStore } from 'react';
import type { EtatFormulaire } from './etat';

type Action<E> = (precedent: E, donnees: FormData) => Promise<E>;

/** Faux au rendu serveur et pendant l'hydratation, vrai ensuite. */
const useHydrate = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

/**
 * L'appel de l'action peut échouer entre le navigateur et le site (coupure, 502, redéploiement) : sans ceci, la page
 * d'erreur remplacerait le formulaire et la saisie serait perdue.
 */
const sansPerte =
  <E extends EtatFormulaire>(action: Action<E>, enPanne: (precedent: E, donnees: FormData) => E): Action<E> =>
  async (precedent, donnees) => {
    try {
      return await action(precedent, donnees);
    } catch (erreur) {
      // Une redirection ou un 404 demandés par le serveur restent l'affaire de Next
      unstable_rethrow(erreur);
      return enPanne(precedent, donnees);
    }
  };

/** `useActionState` pour une action serveur dont l'appel peut échouer : `enPanne` donne alors l'état à montrer. */
export function useEnvoi<E extends EtatFormulaire>(
  action: Action<E>,
  initial: E,
  enPanne: (precedent: E, donnees: FormData) => E,
) {
  const hydrate = useHydrate();
  // Le rendu serveur garde l'action serveur elle-même : c'est elle que poste le formulaire sans JavaScript
  const [etat, envoyer, enAttente] = useActionState<E, FormData>(
    hydrate ? sansPerte(action, enPanne) : action,
    initial as Awaited<E>,
  );
  return { etat, envoyer, enAttente, hydrate };
}
