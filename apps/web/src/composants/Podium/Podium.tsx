import { libellePlace } from '@/api/resultats-places';
import { initiales } from '@/composants/Card/initiales';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import en from '@/i18n/dictionnaires/resultats.en';
import fr from '@/i18n/dictionnaires/resultats.fr';
import type { Langue } from '@/i18n/langues';
import './podium.scss';

type Nomme = {
  masque?: false;
  nom: string;
  detail?: string;
  href?: string;
  image?: { src: string; srcSet?: string; sizes?: string };
};

/** `a` : dernière place d'une place partagée. Un camp masqué n'a ni nom, ni lien, ni image, ni détail. */
export type Place = { rang: 1 | 2 | 3; a?: number } & ({ masque: true } | Nomme);

const RANGS = [1, 2, 3] as const;

function Concurrent({ place, langue }: { place: Place; langue: Langue }) {
  if (place.masque) {
    return (
      <li className="c-podium__concurrent">
        <span className="c-podium__avatar" aria-hidden="true" />
        <span className="c-podium__nom c-podium__nom--masque">{choisir(langue, { fr, en }).masque}</span>
      </li>
    );
  }
  const { rang, nom, detail, href, image } = place;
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
        const a = Math.max(rang, ...concurrents.map((place) => place.a ?? rang));
        const partagee = a > rang ? libellePlace(rang, a, langue) : null;
        return (
          <li key={rang} className={`c-podium__rang c-podium__rang--${rang}`}>
            {/* Le rang se lit avant les noms ; la feuille de style le place dessous */}
            <div className="c-podium__socle">
              <p className="c-podium__numero">
                <span aria-hidden="true">{partagee?.court ?? rang}</span>
                <span className="u-sr-only">{partagee?.long ?? textes.rangs[rang]}</span>
              </p>
              {/* Une place partagée se dit déjà par ses bornes */}
              {!partagee && concurrents.length > 1 && <p className="c-podium__ex-aequo">{textes.exAequo}</p>}
            </div>
            <ul className="c-podium__concurrents" role="list">
              {concurrents.map((place, index) => (
                <Concurrent key={index} place={place} langue={langue} />
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
