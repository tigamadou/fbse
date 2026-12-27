import type { ReactNode } from 'react';
import type { FicheLieu } from '@/api/lieux';
import { choisir } from '@/i18n/dictionnaire';
import lieuxEn from '@/i18n/dictionnaires/lieux.en';
import lieuxFr from '@/i18n/dictionnaires/lieux.fr';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './venue-specs.scss';

type Ligne = { libelle: string; valeur: ReactNode };

/** Les lignes remplies seulement, dans l'ordre de la maquette. */
function lignes(lieu: FicheLieu, langue: Langue): Ligne[] {
  const t = choisir(langue, { fr: lieuxFr, en: lieuxEn });
  const { capacite, postes, detail_postes, tournois } = lieu;
  // Un texte saisi, avec sa langue quand ce n'est pas celle de la page
  const saisi = (texte: string) =>
    texte ? <span lang={lieu.langue === langue ? undefined : lieu.langue}>{texte}</span> : null;
  // Deux morceaux, séparés seulement s'ils sont là tous les deux
  const joindre = (debut: ReactNode, suite: ReactNode) =>
    debut && suite ? (
      <>
        {debut} · {suite}
      </>
    ) : (
      debut || suite
    );
  const equipements = lieu.equipements
    .filter((cle): cle is keyof typeof t.equipements => Object.hasOwn(t.equipements, cle))
    .map((cle) => t.equipements[cle])
    .join(', ');

  const toutes: Ligne[] = [
    {
      libelle: t.specs.capacite,
      valeur: capacite ? t.specs.personnes(formaterNombre(capacite, langue), capacite) : null,
    },
    {
      libelle: t.specs.postes,
      valeur: joindre(postes ? formaterNombre(postes, langue) : null, saisi(detail_postes)),
    },
    { libelle: t.specs.equipements, valeur: joindre(equipements, saisi(lieu.precision_equipements)) },
    { libelle: t.specs.connexion, valeur: saisi(lieu.connexion) },
    { libelle: t.specs.accessibilite, valeur: saisi(lieu.accessibilite) },
    { libelle: t.specs.horaires, valeur: saisi(lieu.horaires) },
    { libelle: t.specs.tournois, valeur: tournois.nombre ? formaterNombre(tournois.nombre, langue) : null },
  ];

  return toutes.filter(({ valeur }) => valeur);
}

/** Faux : la page n'écrit pas le titre du bloc. */
export function aDesCaracteristiques(lieu: FicheLieu): boolean {
  // La langue ne change que les textes, jamais le nombre de lignes
  return lignes(lieu, 'fr').length > 0;
}

/** Caractéristiques d'un lieu. Sans titre de bloc ni conteneur : ils sont à la page. */
export function VenueSpecs({ lieu, langue }: { lieu: FicheLieu; langue: Langue }): ReactNode {
  const remplies = lignes(lieu, langue);
  if (remplies.length === 0) return null;

  return (
    <dl className="c-venue-specs">
      {remplies.map(({ libelle, valeur }) => (
        <div key={libelle} className="c-venue-specs__ligne">
          <dt>{libelle}</dt>
          <dd>{valeur}</dd>
        </div>
      ))}
    </dl>
  );
}
