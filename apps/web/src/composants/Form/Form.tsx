'use client';

import type { ReactNode } from 'react';
import { Button } from '@/composants/Button/Button';
import { Blocage } from './Blocage';
import { useEnvoi } from './envoi';
import { ETAT_INITIAL, type EtatFormulaire, lireValeurs, refuser } from './etat';
import { ResumeErreurs } from './ResumeErreurs';
import { Succes } from './Succes';
import './form.scss';

type Acces = { valeur(nom: string): string | undefined; erreur(nom: string): string | undefined };

/** Formulaire à action serveur, utilisable sans JavaScript. Ses champs gardent l'identifiant par défaut de `Field`. */
export function Form({
  action,
  conservables,
  textes,
  succes,
  children,
}: {
  action: (precedent: EtatFormulaire, donnees: FormData) => Promise<EtatFormulaire>;
  /** Champs à garder si l'appel échoue : la liste blanche de l'action, sans mot de passe ni fichier. */
  conservables: readonly string[];
  textes: { envoyer: string; titreResume: string; titreSucces: string; titrePanne: string; panne: string };
  succes: ReactNode;
  children: (acces: Acces) => ReactNode;
}) {
  const { etat, envoyer, enAttente } = useEnvoi(action, ETAT_INITIAL, (precedent, donnees) => ({
    ...refuser(precedent, [], lireValeurs(donnees, conservables)),
    panne: true,
  }));

  if (etat.statut === 'accepte') {
    return (
      <Succes titre={textes.titreSucces} focaliser>
        {succes}
      </Succes>
    );
  }

  const acces: Acces = {
    valeur: (nom) => etat.valeurs[nom],
    erreur: (nom) => etat.erreurs.find((e) => e.champ === nom)?.message,
  };

  return (
    // La vérification et les messages viennent toujours du serveur
    <form action={envoyer} noValidate className="c-form">
      {etat.statut === 'refuse' && !etat.panne && (
        <ResumeErreurs key={`resume-${etat.envoi}`} titre={textes.titreResume} erreurs={etat.erreurs} focaliser />
      )}
      {etat.panne && (
        <Blocage key={`panne-${etat.envoi}`} titre={textes.titrePanne} focaliser>
          <p>{textes.panne}</p>
        </Blocage>
      )}
      {/* React réinitialise le formulaire après l'action : des champs neufs prennent les valeurs renvoyées */}
      <div key={`champs-${etat.envoi}`} className="c-form__champs">
        {children(acces)}
      </div>
      <div>
        <Button type="submit" taille={48} enCours={enAttente}>
          {textes.envoyer}
        </Button>
      </div>
    </form>
  );
}
