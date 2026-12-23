'use client';

import { Field } from '@/composants/Field/Field';
import { Form } from '@/composants/Form/Form';
import type { Traduction } from '@/i18n/dictionnaire';
import type formulaires from '@/i18n/dictionnaires/formulaires.fr';
import { type Langue, localiser } from '@/i18n/langues';
import { envoyerDemo } from './actions';
import { MODES, SUJETS } from './validation';

/** Le dictionnaire `formulaires` d'une seule langue. */
export type TextesDemo = Traduction<typeof formulaires>;

export function FormulaireDemo({ langue, textes }: { langue: Langue; textes: TextesDemo }) {
  const { champ, formulaire } = textes;
  const { libelles, aides, invite, options } = textes.demo.form;
  const nomsSujets = { partenariat: options.partenariat, presse: options.presse };
  const nomsModes = { 'en-ligne': options.enLigne, 'sur-place': options.surPlace };

  return (
    <Form
      action={envoyerDemo}
      textes={formulaire}
      succes={
        <>
          <p>{formulaire.texteSucces}</p>
          {/* Lien ordinaire : la page est rechargée, le formulaire repart vide, avec ou sans JavaScript */}
          <a href={localiser(langue, '/demo/composants/c-form')}>{formulaire.nouveau}</a>
        </>
      }
    >
      {({ valeur, erreur }) => {
        const commun = (nom: keyof typeof libelles) => ({
          nom,
          libelle: libelles[nom],
          textes: champ,
          erreur: erreur(nom),
        });

        return (
          <>
            <input type="hidden" name="langue" value={langue} />
            <Field
              type="liste"
              {...commun('sujet')}
              obligatoire
              invite={invite}
              options={SUJETS.map((sujet) => ({ valeur: sujet, libelle: nomsSujets[sujet] }))}
              valeur={valeur('sujet')}
            />
            <Field
              type="texte"
              {...commun('nom')}
              obligatoire
              autoComplete="name"
              maxLength={80}
              valeur={valeur('nom')}
            />
            <Field type="email" {...commun('email')} obligatoire autoComplete="email" valeur={valeur('email')} />
            <Field type="telephone" {...commun('telephone')} autoComplete="tel" valeur={valeur('telephone')} />
            <Field type="nombre" {...commun('participants')} min={2} max={256} valeur={valeur('participants')} />
            <Field type="date" {...commun('date')} obligatoire valeur={valeur('date')} />
            <Field
              type="mot-de-passe"
              {...commun('motDePasse')}
              obligatoire
              autoComplete="new-password"
              aide={aides.motDePasse}
            />
            <Field
              type="radios"
              {...commun('mode')}
              obligatoire
              options={MODES.map((mode) => ({ valeur: mode, libelle: nomsModes[mode] }))}
              valeur={valeur('mode')}
            />
            <Field
              type="zone-de-texte"
              {...commun('message')}
              obligatoire
              aide={aides.message}
              maxLength={2000}
              valeur={valeur('message')}
            />
            <Field type="fichier" {...commun('piece')} aide={aides.piece} accept=".png,.jpg,.jpeg,.pdf" />
            <Field type="interrupteur" {...commun('alertes')} valeur={valeur('alertes') ?? 'on'} />
            <Field type="case" {...commun('consentement')} obligatoire valeur={valeur('consentement')} />
          </>
        );
      }}
    </Form>
  );
}
