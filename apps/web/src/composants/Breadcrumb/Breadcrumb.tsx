import './breadcrumb.scss';

type Proprietes = { libelle: string; etapes: { libelle: string; href?: string }[] };

/** Fil d'Ariane. La dernière étape est la page courante : jamais un lien. */
export function Breadcrumb({ libelle, etapes }: Proprietes) {
  if (etapes.length === 0) return null;

  return (
    <nav className="c-breadcrumb" aria-label={libelle}>
      <ol role="list" className="c-breadcrumb__liste">
        {etapes.map((etape, rang) => {
          const derniere = rang === etapes.length - 1;
          return (
            <li key={rang} className="c-breadcrumb__etape">
              {rang > 0 && (
                <span className="c-breadcrumb__separateur" aria-hidden="true">
                  /
                </span>
              )}
              {etape.href && !derniere ? (
                <a className="c-breadcrumb__lien" href={etape.href}>
                  {etape.libelle}
                </a>
              ) : (
                <span className="c-breadcrumb__texte" aria-current={derniere ? 'page' : undefined}>
                  {etape.libelle}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
