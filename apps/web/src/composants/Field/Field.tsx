import type { InputHTMLAttributes, ReactNode } from 'react';
import { ZoneTexte } from './ZoneTexte';
import './field.scss';

type Option = { valeur: string; libelle: string };

type Commun = {
  nom: string;
  libelle: ReactNode;
  textes: { obligatoire: string; facultatif: string };
  obligatoire?: boolean;
  aide?: ReactNode;
  erreur?: string;
  desactive?: boolean;
  /** Défaut `champ-<nom>`, visé par le résumé des erreurs de `Form`. */
  id?: string;
};

export type FieldProps = Commun &
  (
    | {
        type: 'texte' | 'email' | 'telephone' | 'nombre' | 'date' | 'mot-de-passe';
        valeur?: string;
        autoComplete?: string;
        placeholder?: string;
        min?: number;
        max?: number;
        maxLength?: number;
      }
    | { type: 'zone-de-texte'; valeur?: string; maxLength: number; lignes?: number }
    | { type: 'liste'; valeur?: string; options: Option[]; invite?: string }
    | { type: 'radios'; valeur?: string; options: Option[] }
    /** Cochée si la valeur vaut `on`, ce que le navigateur envoie. */
    | { type: 'case'; valeur?: string }
    | { type: 'interrupteur'; valeur?: string }
    | { type: 'fichier'; accept?: string }
  );

const TYPES_HTML = {
  texte: 'text',
  email: 'email',
  telephone: 'tel',
  nombre: 'number',
  date: 'date',
  'mot-de-passe': 'password',
} as const;

export function Field(p: FieldProps) {
  const id = p.id ?? `champ-${p.nom}`;
  const idAide = p.aide ? `${id}-aide` : undefined;
  const idErreur = p.erreur ? `${id}-erreur` : undefined;
  const idCompteur = p.type === 'zone-de-texte' ? `${id}-compteur` : undefined;
  const decritPar = [idAide, idErreur, idCompteur].filter(Boolean).join(' ') || undefined;
  const invalide = p.erreur ? true : undefined;
  const classes = ['c-field', `c-field--${p.type}`, p.erreur && 'has-error', p.desactive && 'is-disabled']
    .filter(Boolean)
    .join(' ');

  // Un réglage a toujours une valeur : l'interrupteur n'est ni obligatoire ni facultatif
  const libelle = (
    <>
      {p.libelle}
      {p.type !== 'interrupteur' && (
        <>
          {' '}
          <span className="c-field__mention">({p.textes[p.obligatoire ? 'obligatoire' : 'facultatif']})</span>
        </>
      )}
    </>
  );
  const aide = p.aide && (
    <div className="c-field__aide" id={idAide}>
      {p.aide}
    </div>
  );
  const erreur = p.erreur && (
    <p className="c-field__erreur" id={idErreur}>
      {p.erreur}
    </p>
  );
  const attributs: InputHTMLAttributes<HTMLElement> = {
    id,
    name: p.nom,
    required: p.obligatoire,
    disabled: p.desactive,
    'aria-describedby': decritPar,
    'aria-invalid': invalide,
  };

  if (p.type === 'case' || p.type === 'interrupteur') {
    return (
      <div className={classes}>
        <div className="c-field__ligne">
          <input
            {...attributs}
            className="c-field__coche"
            type="checkbox"
            role={p.type === 'interrupteur' ? 'switch' : undefined}
            defaultChecked={p.valeur === 'on'}
          />
          <label className="c-field__libelle" htmlFor={id}>
            {/* Un seul élément flex : la mention suit le texte au lieu de passer à la ligne à part */}
            <span>{libelle}</span>
          </label>
        </div>
        {aide}
        {erreur}
      </div>
    );
  }

  if (p.type === 'radios') {
    return (
      <fieldset
        className={classes}
        role="radiogroup"
        aria-labelledby={`${id}-legende`}
        aria-describedby={decritPar}
        aria-invalid={invalide}
      >
        <legend className="c-field__libelle" id={`${id}-legende`}>
          {libelle}
        </legend>
        {aide}
        {p.options.map((option, index) => {
          // Le premier bouton porte l'identifiant du champ : c'est lui que vise le résumé des erreurs
          const idOption = index === 0 ? id : `${id}-${index}`;
          return (
            <div className="c-field__ligne" key={option.valeur}>
              <input
                className="c-field__coche"
                type="radio"
                id={idOption}
                name={p.nom}
                value={option.valeur}
                defaultChecked={p.valeur === option.valeur}
                required={p.obligatoire}
                disabled={p.desactive}
                aria-describedby={decritPar}
              />
              <label className="c-field__choix" htmlFor={idOption}>
                {option.libelle}
              </label>
            </div>
          );
        })}
        {erreur}
      </fieldset>
    );
  }

  return (
    <div className={classes}>
      <label className="c-field__libelle" htmlFor={id}>
        {libelle}
      </label>
      {aide}
      {p.type === 'liste' ? (
        <select {...attributs} className="c-field__saisie" defaultValue={p.valeur ?? ''}>
          {p.invite && <option value="">{p.invite}</option>}
          {p.options.map((option) => (
            <option key={option.valeur} value={option.valeur}>
              {option.libelle}
            </option>
          ))}
        </select>
      ) : p.type === 'zone-de-texte' ? (
        <ZoneTexte
          maxLength={p.maxLength}
          attributs={{ ...attributs, className: 'c-field__saisie', rows: p.lignes ?? 7, defaultValue: p.valeur }}
        />
      ) : p.type === 'fichier' ? (
        <input {...attributs} className="c-field__saisie" type="file" accept={p.accept} />
      ) : (
        <input
          {...attributs}
          className="c-field__saisie"
          type={TYPES_HTML[p.type]}
          inputMode={p.type === 'nombre' ? 'numeric' : undefined}
          // Un mot de passe ne revient jamais dans le HTML, même si on le passe
          defaultValue={p.type === 'mot-de-passe' ? undefined : p.valeur}
          autoComplete={p.autoComplete}
          placeholder={p.placeholder}
          min={p.min}
          max={p.max}
          maxLength={p.maxLength}
        />
      )}
      {erreur}
    </div>
  );
}
