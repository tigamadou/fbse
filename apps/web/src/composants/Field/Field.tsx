import type { ReactNode } from 'react';
import './field.scss';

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

export type FieldProps = Commun & {
  type: 'texte' | 'email' | 'telephone' | 'nombre' | 'date' | 'mot-de-passe';
  valeur?: string;
  autoComplete?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  maxLength?: number;
};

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
  const classes = ['c-field', `c-field--${p.type}`, p.erreur && 'has-error', p.desactive && 'is-disabled']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <label className="c-field__libelle" htmlFor={id}>
        {p.libelle} <span className="c-field__mention">({p.textes[p.obligatoire ? 'obligatoire' : 'facultatif']})</span>
      </label>
      {p.aide && (
        <div className="c-field__aide" id={idAide}>
          {p.aide}
        </div>
      )}
      <input
        className="c-field__saisie"
        id={id}
        name={p.nom}
        type={TYPES_HTML[p.type]}
        inputMode={p.type === 'nombre' ? 'numeric' : undefined}
        // Un mot de passe ne revient jamais dans le HTML, même si on le passe
        defaultValue={p.type === 'mot-de-passe' ? undefined : p.valeur}
        autoComplete={p.autoComplete}
        placeholder={p.placeholder}
        min={p.min}
        max={p.max}
        maxLength={p.maxLength}
        required={p.obligatoire}
        disabled={p.desactive}
        aria-describedby={[idAide, idErreur].filter(Boolean).join(' ') || undefined}
        aria-invalid={p.erreur ? true : undefined}
      />
      {p.erreur && (
        <p className="c-field__erreur" id={idErreur}>
          {p.erreur}
        </p>
      )}
    </div>
  );
}
