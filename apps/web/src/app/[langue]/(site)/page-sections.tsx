import type { ReactNode } from 'react';
import type { Accueil } from '@/api/contenus';
import type { ImageServie } from '@/api/images';
import { Button } from '@/composants/Button/Button';
import { Card } from '@/composants/Card/Card';
import { CommunityCard } from '@/composants/CommunityCard/CommunityCard';
import { LogoRow } from '@/composants/LogoRow/LogoRow';
import { NewsCard } from '@/composants/NewsCard/NewsCard';
import { StatTile } from '@/composants/StatTile/StatTile';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import accueilEn from '@/i18n/dictionnaires/accueil.en';
import accueilFr from '@/i18n/dictionnaires/accueil.fr';
import type { Langue } from '@/i18n/langues';

type Proprietes<Cle extends keyof Accueil> = { donnees: Accueil[Cle]; langue: Langue };

export const textesAccueil = (langue: Langue) => choisir(langue, { fr: accueilFr, en: accueilEn });

type Entete = {
  nom: keyof Accueil;
  /** Modificateur de `l-section` */
  fond?: 'dark' | 'grey' | 'alt';
  surtitre: string;
  titre: string;
  intro?: string;
  /** Un seul lien ou bouton : absent tant que sa page n'est pas déclarée */
  action?: ReactNode;
  /** Pour un lien placé à côté du titre à toutes les largeurs : il vient alors avant le contenu */
  actionEnTete?: boolean;
  children: ReactNode;
};

const idTitre = (nom: keyof Accueil) => `accueil-${nom}`;

function Section({ nom, fond, surtitre, titre, intro, action, actionEnTete, children }: Entete) {
  const classes = [`p-accueil__${nom}`, 'l-section', fond && `l-section--${fond}`].filter(Boolean).join(' ');
  const bloc = action && <div className="p-accueil__action">{action}</div>;
  const grille = actionEnTete ? 'p-accueil__grille p-accueil__grille--action-en-tete' : 'p-accueil__grille';

  // Sans nom : la section ne devient pas un repère, qui doublerait celui de la rangée
  return (
    <section className={classes}>
      <div className={`${grille} l-container`}>
        <div className="p-accueil__tete">
          <p className="l-section-head__kicker">{surtitre}</p>
          <h2 className="l-section-head__title" id={idTitre(nom)}>
            {titre}
          </h2>
          {intro && <p className="p-accueil__intro">{intro}</p>}
        </div>
        {actionEnTete && bloc}
        <div className="p-accueil__contenu">{children}</div>
        {!actionEnTete && bloc}
      </div>
    </section>
  );
}

function Lien({ href, texte }: { href: string; texte: string }) {
  return (
    <a className="p-accueil__tout" href={href}>
      {texte} <span aria-hidden="true">→</span>
    </a>
  );
}

/** Rangée à faire défiler en mobile : un arrêt clavier nommé, sans quoi des cartes sans lien seraient hors d'atteinte. */
function Rangee({ nom, children }: { nom: keyof Accueil; children: ReactNode }) {
  return (
    <div className="p-accueil__rail" role="region" aria-labelledby={idTitre(nom)} tabIndex={0}>
      <ul role="list" className={`p-accueil__cartes p-accueil__cartes--${nom}`}>
        {children}
      </ul>
    </div>
  );
}

export function Actualites({ donnees, langue }: Proprietes<'actualites'>): ReactNode {
  if (donnees.length === 0) return null;
  const { surtitre, titre, tout } = textesAccueil(langue).actualites;
  const href = adresseDisponible('actualites', langue);

  return (
    <Section nom="actualites" surtitre={surtitre} titre={titre} action={href && <Lien href={href} texte={tout} />}>
      <ul role="list" className="p-accueil__cartes p-accueil__cartes--actualites">
        {donnees.map((article) => (
          <li key={article.slug}>
            <NewsCard
              article={article}
              langue={langue}
              href={adresseDisponible('actualites', langue, article.slug)}
              variante="accueil"
              niveau={3}
              sizes="(min-width: 1440px) 440px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, calc(100vw - 40px)"
              aLApproche
            />
          </li>
        ))}
      </ul>
    </Section>
  );
}

// Ordre d'affichage ; une clé absente de cette liste n'a pas de libellé, et n'est pas montrée
const CHIFFRES = ['joueurs', 'teams', 'tournois', 'matchs', 'lieux'] as const;

export function Chiffres({ donnees, langue }: Proprietes<'chiffres'>): ReactNode {
  const { surtitre, titre, libelles } = textesAccueil(langue).chiffres;
  const tuiles = CHIFFRES.flatMap((cle) => {
    const valeur = donnees.find((chiffre) => chiffre.cle === cle)?.valeur;
    return valeur ? [{ cle, valeur }] : [];
  });
  if (tuiles.length === 0) return null;

  return (
    <Section nom="chiffres" fond="dark" surtitre={surtitre} titre={titre}>
      <ul role="list" className="p-accueil__tuiles">
        {tuiles.map(({ cle, valeur }) => (
          <li key={cle}>
            <StatTile valeur={valeur} libelle={libelles[cle]} langue={langue} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

const TAILLES_TOURNOI = '(min-width: 1440px) 440px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, 296px';

const imageCarte = (image: ImageServie | null) =>
  image
    ? {
        src: image.declinaisons[0]?.adresse ?? image.adresse,
        srcSet: image.declinaisons.map(({ largeur, adresse }) => `${adresse} ${largeur}w`).join(', ') || undefined,
        sizes: TAILLES_TOURNOI,
      }
    : undefined;

export function Tournois({ donnees, langue }: Proprietes<'tournois'>): ReactNode {
  if (donnees.length === 0) return null;
  const { surtitre, titre, tout } = textesAccueil(langue).tournois;
  const href = adresseDisponible('tournois', langue);

  return (
    <Section
      nom="tournois"
      fond="grey"
      surtitre={surtitre}
      titre={titre}
      action={href && <Lien href={href} texte={tout} />}
      actionEnTete
    >
      <Rangee nom="tournois">
        {donnees.map((tournoi) => (
          <li key={tournoi.slug}>
            <Card
              type="tournoi"
              avecPhoto
              aLApproche
              niveau={3}
              langue={langue}
              langueTitre={tournoi.langue}
              titre={tournoi.nom}
              code={tournoi.code}
              statut={tournoi.statut}
              href={adresseDisponible('tournois', langue, tournoi.slug)}
              image={imageCarte(tournoi.image)}
            />
          </li>
        ))}
      </Rangee>
    </Section>
  );
}

export function Communautes({ donnees, langue }: Proprietes<'communautes'>): ReactNode {
  if (donnees.length === 0) return null;
  const { surtitre, titre, intro, tout } = textesAccueil(langue).communautes;
  const href = adresseDisponible('communautes', langue);

  return (
    <Section
      nom="communautes"
      fond="grey"
      surtitre={surtitre}
      titre={titre}
      intro={intro}
      action={href && <Lien href={href} texte={tout} />}
    >
      <Rangee nom="communautes">
        {donnees.map((communaute) => (
          <li key={communaute.slug}>
            <CommunityCard
              communaute={communaute}
              langue={langue}
              href={adresseDisponible('communautes', langue, communaute.slug)}
            />
          </li>
        ))}
      </Rangee>
    </Section>
  );
}

export function Associations({ donnees, langue }: Proprietes<'associations'>): ReactNode {
  if (donnees.length === 0) return null;
  const { surtitre, titre, intro, action, tout } = textesAccueil(langue).associations;
  const contact = adresseDisponible('contact', langue);
  const annuaire = adresseDisponible('associations', langue);

  return (
    <Section
      nom="associations"
      surtitre={surtitre}
      titre={titre}
      intro={intro}
      // Le lien vers l'annuaire : sous les logos en mobile, à droite du titre dès « md » (maquette). Un seul pour les deux
      action={
        (annuaire || contact) && (
          <>
            {annuaire && (
              <Button href={annuaire} variante="secondaire" taille={48} className="p-accueil__annuaire">
                {tout}
              </Button>
            )}
            {contact && (
              <Button href={`${contact}?objet=affiliation`} taille={48}>
                {action}
              </Button>
            )}
          </>
        )
      }
    >
      <LogoRow
        libelle={titre}
        logos={donnees.map(({ slug, nom, sigle, image }) => ({
          nom,
          repli: sigle,
          image,
          href: adresseDisponible('associations', langue, slug),
        }))}
      />
    </Section>
  );
}

export function Partenaires({ donnees, langue }: Proprietes<'partenaires'>): ReactNode {
  if (donnees.length === 0) return null;
  const { surtitre, titre, action } = textesAccueil(langue).partenaires;
  const contact = adresseDisponible('contact', langue);

  return (
    <Section
      nom="partenaires"
      fond="alt"
      surtitre={surtitre}
      titre={titre}
      action={
        contact && (
          <Button href={`${contact}?objet=partenariat`} variante="secondaire" taille={48}>
            {action}
          </Button>
        )
      }
    >
      <LogoRow
        libelle={titre}
        logos={donnees.map(({ nom, lien, image }) => ({ nom, repli: nom, image, href: lien || undefined }))}
      />
    </Section>
  );
}
