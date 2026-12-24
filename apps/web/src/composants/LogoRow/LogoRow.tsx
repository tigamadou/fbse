import type { ReactNode } from 'react';
import type { ImageServie } from '@/api/images';
import { Photo } from '@/composants/Photo/Photo';
import './logo-row.scss';

type Logo = { nom: string; repli: string; image: ImageServie | null; href?: string };

function Contenu({ nom, repli, image }: Logo) {
  if (image) return <Photo image={image} description={nom} sizes="120px" />;
  return (
    <>
      {repli}
      {repli !== nom && <span className="u-sr-only">{nom}</span>}
    </>
  );
}

/** Rangée de logos : à faire défiler en mobile, à la ligne au-dessus. `libelle` nomme la liste, arrêt clavier. */
export function LogoRow({ logos, libelle }: { logos: Logo[]; libelle?: string }): ReactNode {
  if (logos.length === 0) return null;

  return (
    // La rangée défile en mobile : sans arrêt clavier, des logos sans lien y seraient hors d'atteinte
    <ul className="c-logo-row" tabIndex={0} aria-label={libelle}>
      {logos.map((logo) => (
        <li key={logo.nom}>
          {logo.href ? (
            <a className="c-logo-row__case" href={logo.href}>
              <Contenu {...logo} />
            </a>
          ) : (
            <span className="c-logo-row__case">
              <Contenu {...logo} />
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
