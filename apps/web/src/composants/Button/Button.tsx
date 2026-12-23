import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import './button.scss';

// « HTMLElement » : un même gestionnaire vaut pour le lien et pour le bouton
type Natifs = Omit<ButtonHTMLAttributes<HTMLElement> & AnchorHTMLAttributes<HTMLElement>, 'href' | 'children'>;

type Proprietes = Natifs & {
  variante?: 'principal' | 'secondaire' | 'tertiaire';
  taille?: 40 | 44 | 48;
  pleineLargeur?: boolean;
  icone?: ReactNode;
  enCours?: boolean;
  href?: string;
  children: ReactNode;
};

/** Un lien si `href`, un bouton sinon. */
export function Button({
  variante = 'principal',
  taille = 44,
  pleineLargeur,
  icone,
  enCours,
  href,
  className,
  children,
  ...natifs
}: Proprietes) {
  const classes = [
    'c-button',
    `c-button--${variante}`,
    `c-button--${taille}`,
    pleineLargeur && 'c-button--pleine',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const contenu = (
    <>
      {icone && (
        <span className="c-button__icone" aria-hidden="true">
          {icone}
        </span>
      )}
      {children}
    </>
  );

  if (href === undefined) {
    return (
      <button type="button" {...natifs} {...(enCours && { disabled: true, 'aria-busy': true })} className={classes}>
        {contenu}
      </button>
    );
  }

  // Un lien ne se désactive pas : il perd son adresse, et reste annoncé comme un lien indisponible
  const inactif = enCours || natifs.disabled;
  return (
    <a
      {...natifs}
      {...(inactif && { role: 'link', 'aria-disabled': true, 'aria-busy': enCours || undefined, onClick: undefined })}
      href={inactif ? undefined : href}
      className={classes}
    >
      {contenu}
    </a>
  );
}
