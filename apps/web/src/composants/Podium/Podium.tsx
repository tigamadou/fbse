import { initiales } from '@/composants/Card/initiales';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import type { Langue } from '@/i18n/langues';
import './podium.scss';

export type Place = {
  rang: 1 | 2 | 3;
  nom: string;
  detail?: string;
  href?: string;
  image?: { src: string; srcSet?: string; sizes?: string };
};

const RANGS = [1, 2, 3] as const;

function Concurrent({ place: { rang, nom, detail, href, image } }: { place: Place }) {
  const cote = rang === 1 ? 64 : 52;

  return (
    <li className="c-podium__concurrent">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- adresse S3 fournie par l'appelant
        <img
          className="c-podium__avatar"
          {...image}
          alt=""
          width={cote}
          height={cote}
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span className="c-podium__avatar" aria-hidden="true">
          {initiales(nom)}
        </span>
      )}
      {href ? (
        <a className="c-podium__nom" href={href}>
          {nom}
        </a>
      ) : (
        <span className="c-podium__nom">{nom}</span>
      )}
      {detail && <span className="c-podium__detail">{detail}</span>}
    </li>
  );
}

/** Une entrée par concurrent, l'ex æquo répétant le rang. Sans concurrent, l'appelant montre son état vide. */
export function Podium({ langue, places }: { langue: Langue; places: Place[] }) {
  if (places.length === 0) return null;
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn });

  return (
    <ol className="c-podium" role="list" aria-label={textes.titrePodium}>
      {RANGS.map((rang) => {
        const concurrents = places.filter((place) => place.rang === rang);
        if (concurrents.length === 0) return null;
        return (
          <li key={rang} className={`c-podium__rang c-podium__rang--${rang}`}>
            {/* Le rang se lit avant les noms ; la feuille de style le place dessous */}
            <div className="c-podium__socle">
              <p className="c-podium__numero">
                <span aria-hidden="true">{rang}</span>
                <span className="u-sr-only">{textes.rangs[rang]}</span>
              </p>
              {concurrents.length > 1 && <p className="c-podium__ex-aequo">{textes.exAequo}</p>}
            </div>
            <ul className="c-podium__concurrents" role="list">
              {concurrents.map((place, index) => (
                <Concurrent key={index} place={place} />
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
