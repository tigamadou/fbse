import { Label } from '@/composants/Label/Label';
import { ALApproche } from '@/composants/Photo/ALApproche';
import { type Statut, Status } from '@/composants/Status/Status';
import { choisir } from '@/i18n/dictionnaire';
import cartesEn from '@/i18n/dictionnaires/cartes.en';
import cartesFr from '@/i18n/dictionnaires/cartes.fr';
import { formaterDate, formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { initiales } from './initiales';
import './card.scss';

type Image = { src: string; srcSet?: string; sizes?: string };
type Commun = {
  langue: Langue;
  /** Absent : la carte n'a aucun lien */
  href?: string;
  niveau?: 2 | 3 | 4;
  /** Langue du titre, s'il n'est pas traduit dans celle de la page */
  langueTitre?: Langue;
};

export type CarteJoueur = Commun & {
  type: 'joueur';
  pseudo: string;
  nom?: string;
  departement?: string;
  team?: string;
  jeux?: string[];
  image?: Image;
};
export type CarteTeam = Commun & {
  type: 'team';
  nom: string;
  tag: string;
  jeu?: string;
  ville?: string;
  joueurs?: number;
  membres?: number;
  podiums?: number;
  image?: Image;
};
export type CarteTournoi = Commun & {
  type: 'tournoi';
  titre: string;
  code: string;
  statut: Statut;
  label?: 'officiel' | 'communautaire';
  date?: Date;
  lieu?: string;
  inscrits?: number;
  places?: number;
  image?: Image;
  avecPhoto?: boolean;
  /** La photo n'est demandée qu'à son entrée dans l'écran ; sans effet sans `avecPhoto` */
  aLApproche?: boolean;
};

/** Carte d'un joueur, d'une team ou d'un tournoi : un seul lien au plus, étendu à toute la carte. */
export function Card(p: CarteJoueur | CarteTeam | CarteTournoi) {
  if (p.type === 'joueur') return <Joueur {...p} />;
  if (p.type === 'team') return <Team {...p} />;
  return p.avecPhoto ? <TournoiPhoto {...p} /> : <Tournoi {...p} />;
}

/** Assemble les données présentes : ni séparateur orphelin, ni ligne vide. */
const joindre = (...parties: (string | undefined)[]) => parties.filter(Boolean).join(' · ');

function Ligne({ texte, discrete }: { texte: string; discrete?: boolean }) {
  if (!texte) return null;
  return <p className={discrete ? 'c-card__ligne c-card__ligne--discrete' : 'c-card__ligne'}>{texte}</p>;
}

// Le titre vient en premier dans le document ; la feuille de style place vignette et en-tête
function Titre({ niveau = 3, href, langue, langueTitre, texte, tag }: Commun & { texte: string; tag?: string }) {
  const Balise = `h${niveau}` as const;
  return (
    <Balise className="c-card__titre" lang={langueTitre === langue ? undefined : langueTitre}>
      {href ? (
        <a className="c-card__lien" href={href}>
          {texte}
        </a>
      ) : (
        texte
      )}
      {tag && (
        <>
          {' '}
          <span className="c-card__tag">[{tag}]</span>
        </>
      )}
    </Balise>
  );
}

function Vignette({ image, repli, cote }: { image?: Image; repli: string; cote: number }) {
  if (!image) {
    return (
      <span className="c-card__vignette" aria-hidden="true">
        {repli}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- adresses S3 et srcset fournis par l'appelant
    <img className="c-card__vignette" {...image} alt="" width={cote} height={cote} loading="lazy" decoding="async" />
  );
}

function Joueur(p: CarteJoueur) {
  return (
    <article className="c-card c-card--joueur">
      <div className="c-card__corps">
        <Titre {...p} texte={p.pseudo} />
        {p.nom && <p className="c-card__nom">{p.nom}</p>}
        <Ligne texte={joindre(p.departement, p.team)} />
        <Ligne texte={joindre(...(p.jeux ?? []))} discrete />
      </div>
      <Vignette image={p.image} repli={initiales(p.pseudo)} cote={52} />
    </article>
  );
}

/** « 1 joueur », « 8 joueurs » : l'accord suit la langue (« 0 joueur », mais « 0 players »). */
function compter(langue: Langue, nombre: number | undefined, un: string, plusieurs: string) {
  if (nombre === undefined) return undefined;
  const mot = new Intl.PluralRules(langue).select(nombre) === 'one' ? un : plusieurs;
  return `${formaterNombre(nombre, langue)} ${mot}`;
}

function Team(p: CarteTeam) {
  const textes = choisir(p.langue, { fr: cartesFr, en: cartesEn });
  // Le nombre et le mot ne se séparent pas en fin de ligne
  const membres = compter(p.langue, p.membres, textes.membre, textes.membres)?.replace(/ (?=\S+$)/, '\u00a0');
  const effectif = joindre(
    membres,
    compter(p.langue, p.joueurs, textes.joueur, textes.joueurs),
    compter(p.langue, p.podiums, textes.podium, textes.podiums),
  );

  return (
    <article className="c-card c-card--team">
      <div className="c-card__corps">
        <Titre {...p} texte={p.nom} tag={p.tag} />
        <Ligne texte={joindre(p.jeu, p.ville)} />
        <Ligne texte={effectif} discrete />
      </div>
      <Vignette image={p.image} repli={p.tag} cote={52} />
    </article>
  );
}

function inscriptions({ langue, inscrits, places }: CarteTournoi): string {
  if (inscrits === undefined) return '';
  const textes = choisir(langue, { fr: cartesFr, en: cartesEn });
  if (places === undefined) return compter(langue, inscrits, textes.inscrit, textes.inscrits)!;
  return `${formaterNombre(inscrits, langue)} / ${formaterNombre(places, langue)} ${textes.inscrits}`;
}

function Tournoi(p: CarteTournoi) {
  return (
    <article className="c-card c-card--tournoi">
      <Titre {...p} texte={p.titre} />
      <div className="c-card__entete">
        <Vignette image={p.image} repli={p.code} cote={40} />
        {p.label && <Label type={p.label} langue={p.langue} dense />}
        <span className="c-card__statut">
          <Status statut={p.statut} langue={p.langue} />
        </span>
      </div>
      <Ligne texte={joindre(p.date && formaterDate(p.date, p.langue), p.lieu)} />
      <Ligne texte={inscriptions(p)} discrete />
    </article>
  );
}

/** Photo, statut et titre seulement : le reste se lit sur la fiche du tournoi. */
function TournoiPhoto(p: CarteTournoi) {
  const photo = p.image && (
    // eslint-disable-next-line @next/next/no-img-element -- adresses S3 et srcset fournis par l'appelant
    <img {...p.image} alt="" width={320} height={180} loading="lazy" decoding="async" />
  );

  return (
    <article className="c-card c-card--tournoi c-card--photo">
      <Titre {...p} texte={p.titre} />
      <div className="c-card__media">
        {photo ? (
          <>
            {p.aLApproche ? <ALApproche>{photo}</ALApproche> : photo}
            <span className="c-card__voile" />
          </>
        ) : (
          <span className="c-card__code" aria-hidden="true">
            {p.code}
          </span>
        )}
        <span className="c-card__statut-photo">
          <Status statut={p.statut} langue={p.langue} surPhoto />
        </span>
      </div>
    </article>
  );
}
