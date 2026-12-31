import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Bracket, Camp, FormatPhase, LigneGroupe } from '@/api/bracket';
import { nomCamp } from '@/api/bracket-tours';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import type { Langue } from '@/i18n/langues';
import '../Table/table.scss';
import './group-table.scss';

type Proprietes = {
  groupe: Bracket['groupes'][number];
  format: FormatPhase;
  langue: Langue;
  /** Adresse déjà localisée du joueur ou de la team ; `undefined` tant que sa page n'est pas ouverte. */
  adresseCamp: (camp: Camp) => string | undefined;
};

type Colonne = {
  titre: string | { court: string; long: string };
  rendu: (ligne: LigneGroupe) => ReactNode;
  numerique?: boolean;
  enTeteLigne?: boolean;
};

/**
 * Le classement d'une poule, dans l'ordre reçu. Il reprend les styles de `c-table` sans en être un : ses en-têtes sont
 * des abréviations doublées du mot entier, que les colonnes de `Table` (un simple texte) ne permettent pas.
 */
export function GroupTable({ groupe, format, langue, adresseCamp }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr, en }).groupe;
  const { numero, qualifies, lignes } = groupe;
  const championnat = format === 'championnat';
  const titre = championnat ? textes.championnat : textes.titre(numero);
  const idTitre = `poule-${numero}-legende`;
  const qualifie = ({ rang }: LigneGroupe) => rang <= qualifies;

  const participant = ({ camp }: LigneGroupe) => {
    const adresse = camp.genre === 'joueur' || camp.genre === 'team' ? adresseCamp(camp) : undefined;
    const nom = nomCamp(camp, langue);
    return adresse ? (
      <Link className="c-group-table__lien" href={adresse} prefetch={false}>
        {nom}
      </Link>
    ) : (
      nom
    );
  };

  const colonnes: Colonne[] = [
    {
      titre: textes.rang,
      rendu: ({ rang, aleatoire }) => (
        <>
          {rang}
          {aleatoire && (
            <>
              <span aria-hidden="true">{textes.aleatoire.marque}</span>
              <span className="u-sr-only">, {textes.aleatoire.texte}</span>
            </>
          )}
        </>
      ),
    },
    {
      titre: textes.participant,
      enTeteLigne: true,
      rendu: (ligne) => (
        <>
          {participant(ligne)}
          {qualifie(ligne) && (
            <>
              <span className="c-group-table__marque" aria-hidden="true">
                {textes.qualifie.marque}
              </span>
              <span className="u-sr-only">, {textes.qualifie.texte}</span>
            </>
          )}
        </>
      ),
    },
    { titre: textes.joues, numerique: true, rendu: ({ joues }) => joues },
    { titre: textes.gagnes, numerique: true, rendu: ({ gagnes }) => gagnes },
    ...(championnat || lignes.some(({ nuls }) => nuls > 0)
      ? [{ titre: textes.nuls, numerique: true, rendu: ({ nuls }: LigneGroupe) => nuls }]
      : []),
    { titre: textes.perdus, numerique: true, rendu: ({ perdus }) => perdus },
    { titre: textes.manches, numerique: true, rendu: ({ manches }) => `${manches[0]}–${manches[1]}` },
    ...(championnat ? [{ titre: textes.points, numerique: true, rendu: ({ points }: LigneGroupe) => points }] : []),
  ];

  const legende = [
    lignes.some(qualifie) && textes.qualifie,
    lignes.some(({ aleatoire }) => aleatoire) && textes.aleatoire,
  ].filter((marque) => marque !== false);

  const classe = (base: string, numerique?: boolean) => (numerique ? `${base} ${base}--numerique` : base);

  return (
    <section className="c-group-table">
      <h2 className="c-group-table__titre">{titre}</h2>
      {/* Toujours focalisable : le serveur ignore si le tableau déborde */}
      <div className="c-table" role="region" aria-labelledby={idTitre} tabIndex={0}>
        <table className="c-table__tableau c-group-table__tableau">
          <caption id={idTitre} className="u-sr-only">
            {titre}
          </caption>
          <thead>
            <tr>
              {colonnes.map(({ titre: entete, numerique }, i) => (
                <th key={i} scope="col" className={classe('c-table__entete', numerique)}>
                  {typeof entete === 'string' ? (
                    entete
                  ) : (
                    <>
                      <abbr title={entete.long} aria-hidden="true">
                        {entete.court}
                      </abbr>
                      <span className="u-sr-only">{entete.long}</span>
                    </>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lignes.map((ligne, i) => (
              <tr key={i} className="c-table__ligne">
                {colonnes.map(({ rendu, numerique, enTeteLigne }, j) => {
                  const Cellule = enTeteLigne ? 'th' : 'td';
                  return (
                    <Cellule
                      key={j}
                      scope={enTeteLigne ? 'row' : undefined}
                      className={classe('c-table__cellule', numerique)}
                    >
                      {rendu(ligne)}
                    </Cellule>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {legende.length > 0 && (
        <ul className="c-group-table__legende" role="list">
          {legende.map(({ marque, texte }) => (
            <li key={marque}>
              <span aria-hidden="true">{textes.legende(marque)}</span>
              {texte}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
