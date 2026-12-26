'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, type ReactNode, useEffect, useRef, useSyncExternalStore } from 'react';

type Proprietes = {
  /** Déjà localisée */
  action: string;
  /** Valeur appliquée de chaque liste, par paramètre */
  valeurs: Record<string, string>;
  aide: string;
  idAide: string;
  children: ReactNode;
};

const rien = () => () => {};

/** Formulaire GET ordinaire sans JavaScript ; avec, une liste déroulante s'applique dès le choix. */
export function FormulaireFiltres({ action, valeurs, aide, idAide, children }: Proprietes): ReactNode {
  const router = useRouter();
  const formulaire = useRef<HTMLFormElement>(null);
  const signature = JSON.stringify(valeurs);
  const appliquee = useRef(signature);
  const monte = useSyncExternalStore(
    rien,
    () => true,
    () => false,
  );

  // Les listes ne sont pas contrôlées et survivent à la navigation : elles suivent l'adresse quand elle change. Pas de
  // « key », qui les recréerait et ferait perdre le focus.
  useEffect(() => {
    if (appliquee.current === signature) return;
    appliquee.current = signature;
    const voulues = JSON.parse(signature) as Record<string, string>;
    for (const liste of formulaire.current!.querySelectorAll('select')) {
      liste.value = voulues[liste.name] ?? '';
      // Valeur absente des choix : « tous »
      if (liste.selectedIndex < 0) liste.value = '';
    }
  }, [signature]);

  function appliquer(evenement: FormEvent<HTMLFormElement>) {
    const requete = new URLSearchParams();
    for (const [nom, valeur] of new FormData(evenement.currentTarget)) {
      if (valeur) requete.append(nom, String(valeur));
    }
    const texte = requete.toString();
    router.push(texte ? `${action}?${texte}` : action, { scroll: false });
  }

  return (
    <form
      ref={formulaire}
      className="c-directory-filters__formulaire"
      action={action}
      method="get"
      onChange={appliquer}
      data-monte={monte || undefined}
    >
      {children}
      {/* Fausse sans JavaScript : elle n'arrive qu'une fois la page reprise */}
      {monte && (
        <p id={idAide} className="u-sr-only">
          {aide}
        </p>
      )}
    </form>
  );
}
