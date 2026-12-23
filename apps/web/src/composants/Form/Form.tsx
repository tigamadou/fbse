'use client';

import { type ReactNode, useActionState } from 'react';
import { Button } from '@/composants/Button/Button';
import { ETAT_INITIAL, type EtatFormulaire } from './etat';
import { ResumeErreurs } from './ResumeErreurs';
import { Succes } from './Succes';
import './form.scss';

type Acces = { valeur(nom: string): string | undefined; erreur(nom: string): string | undefined };

/** Formulaire à action serveur, utilisable sans JavaScript. Ses champs gardent l'identifiant par défaut de `Field`. */
export function Form({
  action,
  textes,
  succes,
  children,
}: {
  action: (precedent: EtatFormulaire, donnees: FormData) => Promise<EtatFormulaire>;
  textes: { envoyer: string; titreResume: string; titreSucces: string };
  succes: ReactNode;
  children: (acces: Acces) => ReactNode;
}) {
  const [etat, envoyer, enAttente] = useActionState(action, ETAT_INITIAL);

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
      {etat.statut === 'refuse' && (
        <ResumeErreurs key={`resume-${etat.envoi}`} titre={textes.titreResume} erreurs={etat.erreurs} focaliser />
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
