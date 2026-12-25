'use client';

import { unstable_rethrow } from 'next/navigation';
import { type ReactNode, useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { Button } from '@/composants/Button/Button';
import { Field } from '@/composants/Field/Field';
import { lireValeurs, refuser } from '@/composants/Form/etat';
import { ResumeErreurs } from '@/composants/Form/ResumeErreurs';
import { Succes } from '@/composants/Form/Succes';
import { type Langue, localiser } from '@/i18n/langues';
import { CHAMPS, ETAT_CONTACT, type EtatContact, type Objet, OBJETS } from './etat';
import type { TextesContactForm } from './textes';
import '@/composants/Form/form.scss';
import './contact-form.scss';

type Action = (precedent: EtatContact, donnees: FormData) => Promise<EtatContact>;

type Proprietes = {
  action: Action;
  langue: Langue;
  objetInitial: Objet;
  /** Écrite dans la configuration du site : elle s'affiche quand la base est injoignable. */
  courrielSecours: string;
  /** Adresse de la politique de confidentialité, si la page est disponible. */
  confidentialite?: string;
  textes: TextesContactForm;
};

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
  (action: Action): Action =>
  async (precedent, donnees) => {
    try {
      return await action(precedent, donnees);
    } catch (erreur) {
      // Une redirection ou un 404 demandés par le serveur restent l'affaire de Next
      unstable_rethrow(erreur);
      const valeurs = lireValeurs(donnees, CHAMPS);
      return { ...ETAT_CONTACT, ...refuser(precedent, [], valeurs), blocage: 'panne' };
    }
  };

/** Refus qui ne tient à aucun champ : il prend la place et le focus du résumé des erreurs. */
function Blocage({ titre, children }: { titre: string; children: ReactNode }) {
  const idTitre = useId();
  const bloc = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bloc.current?.focus();
  }, []);

  return (
    // autoFocus : l'attribut du HTML serveur est le seul moyen de donner le focus sans JavaScript
    <div
      className="c-form__resume c-contact-form__blocage"
      ref={bloc}
      tabIndex={-1}
      role="group"
      aria-labelledby={idTitre}
      autoFocus
    >
      <h2 className="c-form__titre-resume" id={idTitre}>
        {titre}
      </h2>
      {children}
    </div>
  );
}

/**
 * Formulaire de contact, utilisable sans JavaScript. Les champs propres à un objet sont tous rendus : ceux des autres
 * objets ne sont masqués qu'une fois le composant hydraté.
 */
export function ContactForm({ action, langue, objetInitial, courrielSecours, confidentialite, textes }: Proprietes) {
  const hydrate = useHydrate();
  // Le rendu serveur garde l'action serveur elle-même : c'est elle que poste le formulaire sans JavaScript
  const [etat, envoyer, enAttente] = useActionState(hydrate ? sansPerte(action) : action, ETAT_CONTACT);
  // L'objet choisi depuis le dernier envoi ; après un envoi, celui que rend l'action fait foi
  const [choisi, setChoisi] = useState<{ envoi: number; objet: string }>();
  const champs = useRef<HTMLDivElement>(null);
  const envoiAuMontage = useRef(etat.envoi);

  // La liste a pu changer avant l'hydratation, sans que React le sache
  useEffect(() => {
    const liste = champs.current?.querySelector('select');
    if (liste) setChoisi({ envoi: envoiAuMontage.current, objet: liste.value });
  }, []);

  if (etat.statut === 'accepte') {
    return (
      <Succes titre={textes.succes.titre} focaliser>
        <p>
          {textes.succes.delaiAvant}
          {etat.courriel}
          {textes.succes.delaiApres}
        </p>
        <p>
          {textes.succes.reference} <strong className="c-contact-form__reference">{etat.reference}</strong>
        </p>
        {/* Lien ordinaire : la page est rechargée, le formulaire repart vide, avec ou sans JavaScript */}
        <Button variante="secondaire" href={localiser(langue, '/contact')}>
          {textes.succes.nouveau}
        </Button>
      </Succes>
    );
  }

  const { libelles, portees, mention, accord } = textes;
  const valeur = (nom: string) => etat.valeurs[nom];
  const commun = (nom: keyof typeof libelles & string) => ({
    nom,
    libelle: libelles[nom] as ReactNode,
    textes: textes.champ,
    erreur: etat.erreurs.find((e) => e.champ === nom)?.message,
    valeur: valeur(nom),
  });
  const avecPortee = (libelle: string, portee: string) => (
    <>
      {libelle} <span className="c-contact-form__portee">{portee}</span>
    </>
  );

  return (
    // La vérification et les messages viennent toujours du serveur
    <form action={envoyer} noValidate className={`c-form c-contact-form${hydrate ? ' is-hydrate' : ''}`}>
      {etat.erreurs.length > 0 && (
        <ResumeErreurs key={`resume-${etat.envoi}`} titre={textes.titreResume} erreurs={etat.erreurs} focaliser />
      )}
      {etat.blocage && (
        <Blocage
          key={`blocage-${etat.envoi}`}
          titre={etat.blocage === 'panne' ? textes.blocage.titrePanne : textes.blocage.titre}
        >
          <p>{textes.blocage[etat.blocage]}</p>
          {etat.blocage === 'panne' && <a href={`mailto:${courrielSecours}`}>{courrielSecours}</a>}
        </Blocage>
      )}
      {/* React réinitialise le formulaire après l'action : des champs neufs prennent les valeurs renvoyées */}
      <div
        key={`champs-${etat.envoi}`}
        ref={champs}
        className="c-form__champs c-contact-form__champs"
        data-objet={choisi?.envoi === etat.envoi ? choisi.objet : (valeur('objet') ?? objetInitial)}
        onChange={({ target }) => {
          if (target instanceof HTMLSelectElement) setChoisi({ envoi: etat.envoi, objet: target.value });
        }}
      >
        <input type="hidden" name="langue" value={langue} />
        <Field
          type="liste"
          {...commun('objet')}
          obligatoire
          options={OBJETS.map((objet) => ({ valeur: objet, libelle: textes.objets[objet] }))}
          valeur={valeur('objet') ?? objetInitial}
        />
        <div className="c-contact-form__presse">
          <Field
            type="texte"
            {...commun('media')}
            libelle={avecPortee(libelles.media, portees.presse)}
            obligatoire
            maxLength={120}
          />
        </div>
        <div className="c-contact-form__signalement">
          <p className="c-contact-form__mention">
            {mention.avant}
            <a href={`tel:${mention.numero}`}>{mention.numero}</a>
            {mention.apres}
          </p>
          <Field
            type="texte"
            {...commun('page_concernee')}
            libelle={avecPortee(libelles.page_concernee, portees.signalement)}
            maxLength={300}
          />
        </div>
        <div className="c-contact-form__identite">
          <Field type="texte" {...commun('nom')} obligatoire autoComplete="name" maxLength={120} />
          <Field type="email" {...commun('courriel')} obligatoire autoComplete="email" maxLength={254} />
        </div>
        <Field type="zone-de-texte" {...commun('message')} obligatoire aide={textes.aideMessage} maxLength={2000} />
        <Field
          type="case"
          nom="accord"
          libelle={
            <>
              {accord.avant}
              {confidentialite ? (
                <a href={confidentialite} target="_blank" rel="noopener">
                  {accord.lien}
                </a>
              ) : (
                accord.lien
              )}
              {accord.apres}
            </>
          }
          textes={textes.champ}
          erreur={etat.erreurs.find((e) => e.champ === 'accord')?.message}
          valeur={valeur('accord')}
          obligatoire
        />
        {/* Champ piège : hors de l'écran, du clavier et des lecteurs d'écran ; rempli, rien n'est enregistré */}
        <div className="c-contact-form__piege" aria-hidden="true">
          <label htmlFor="champ-site_web">{libelles.piege}</label>
          <input id="champ-site_web" name="site_web" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>
      <div>
        <Button type="submit" taille={48} enCours={enAttente}>
          {textes.envoyer}
        </Button>
      </div>
    </form>
  );
}
