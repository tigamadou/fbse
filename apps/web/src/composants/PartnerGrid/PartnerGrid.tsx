import type { ReactNode } from 'react';
import type { Partenaires } from '@/api/partenaires';
import { choisir } from '@/i18n/dictionnaire';
import partenairesEn from '@/i18n/dictionnaires/partenaires.en';
import partenairesFr from '@/i18n/dictionnaires/partenaires.fr';
import type { Langue } from '@/i18n/langues';
import { Photo } from '../Photo/Photo';
import './partner-grid.scss';

type Partenaire = Partenaires['niveaux'][number]['partenaires'][number];

/** Avec un lien, toute la carte est ce lien. Sans logo, le nom en tient lieu. */
function Carte({ partenaire, langue }: { partenaire: Partenaire; langue: Langue }): ReactNode {
  const { nom, description, lien, image } = partenaire;
  const { siteOfficiel } = choisir(langue, { fr: partenairesFr, en: partenairesEn });
  const Balise = lien ? 'a' : 'div';

  return (
    <Balise className="c-partner-grid__carte" href={lien || undefined}>
      {image && (
        <div className="c-partner-grid__zone">
          {/* Sans description : le nom écrit dessous nomme le partenaire */}
          <Photo image={image} sizes="(min-width: 768px) 320px, 45vw" />
        </div>
      )}
      <h3 className={image ? 'c-partner-grid__nom' : 'c-partner-grid__nom c-partner-grid__zone'}>{nom}</h3>
      {description && (
        <p className="c-partner-grid__description" lang={partenaire.langue === langue ? undefined : partenaire.langue}>
          {description}
        </p>
      )}
      {lien && (
        <span className="c-partner-grid__site">
          {siteOfficiel}
          <span aria-hidden="true"> ↗</span>
        </span>
      )}
    </Balise>
  );
}

/** Partenaires groupés par niveau, dans l'ordre reçu ; un niveau sans partenaire est ignoré. */
export function PartnerGrid({ niveaux, langue }: { niveaux: Partenaires['niveaux']; langue: Langue }): ReactNode {
  const textes = choisir(langue, { fr: partenairesFr, en: partenairesEn });
  const remplis = niveaux.filter(({ partenaires }) => partenaires.length > 0);
  if (remplis.length === 0) return null;

  return (
    <div className="c-partner-grid">
      {remplis.map(({ cle, partenaires }) => (
        <section key={cle} className={`c-partner-grid__niveau c-partner-grid__niveau--${cle}`}>
          <h2 className="c-partner-grid__titre">{textes.niveaux[cle]}</h2>
          <ul role="list" className="c-partner-grid__liste">
            {partenaires.map((partenaire, rang) => (
              <li key={rang}>
                <Carte partenaire={partenaire} langue={langue} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
