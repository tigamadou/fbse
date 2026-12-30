import type { ReactNode } from 'react';
import type { Adresse, LigneJoueur, Liste } from '@/api/annuaires';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { formaterNombre } from '@/i18n/formats';
import { Card } from '../Card/Card';
import { initiales } from '../Card/initiales';
import { vignette } from '../Card/vignette';
import { type Colonne, Table } from '../Table/Table';
import type { Tri } from '../Table/tri';
import type { Vue } from '../ViewSwitch/ViewSwitch';
import './player-directory.scss';

type Proprietes = Liste & { joueurs: LigneJoueur[]; vue: Vue; tri: Tri; adresse: Adresse };

const nommer = ({ tag, nom }: LigneJoueur['teams'][number]) => `[${tag}] ${nom}`;

/** Cellule sans donnée : un tiret à l'œil, les mots à l'oreille. */
const absent = (texte: string) => (
  <>
    <span aria-hidden="true">—</span>
    <span className="u-sr-only">{texte}</span>
  </>
);

/** Annuaire des joueurs. Il ne trie ni ne filtre ; sans joueur, les états vides sont à la page. */
export function PlayerDirectory({ langue, chemin, parametres, joueurs, vue, tri, adresse }: Proprietes): ReactNode {
  if (joueurs.length === 0) return null;
  const textes = choisir(langue, { fr: annuairesFr, en: annuairesEn });

  const identite = ({ slug, pseudo, nom, image }: LigneJoueur) => {
    const photo = vignette(image, '36px');
    const href = adresse(slug);
    const lien = href ? (
      <a className="c-player-directory__lien" href={href}>
        {pseudo}
      </a>
    ) : (
      <span>{pseudo}</span>
    );
    return (
      <span className="c-player-directory__identite">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- adresses S3 et srcset fournis par l'API
          <img
            className="c-player-directory__avatar"
            {...photo}
            alt=""
            width={36}
            height={36}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="c-player-directory__avatar" aria-hidden="true">
            {initiales(pseudo)}
          </span>
        )}
        {nom ? (
          <span className="c-player-directory__qui">
            {lien} <span className="c-player-directory__nom">{nom}</span>
          </span>
        ) : (
          lien
        )}
      </span>
    );
  };

  const colonnes: Colonne<LigneJoueur>[] = [
    { cle: 'pseudo', titre: textes.colonnes.pseudo, rendu: identite, triable: true, enTeteLigne: true, fort: true },
    {
      cle: 'departement',
      titre: textes.colonnes.departement,
      rendu: ({ departement }) => departement?.nom ?? absent(textes.absent.departement),
    },
    {
      cle: 'team',
      titre: textes.colonnes.team,
      rendu: ({ teams }) =>
        teams.length === 0
          ? absent(textes.absent.team)
          : teams.map((team) => (
              <span key={team.slug} className="c-player-directory__team">
                {nommer(team)}
              </span>
            )),
    },
    {
      cle: 'jeux',
      titre: textes.colonnes.jeux,
      rendu: ({ jeux }) => jeux.map(({ nom }) => nom).join(' · ') || absent(textes.absent.jeux),
    },
    {
      cle: 'tournois',
      titre: textes.colonnes.tournoisIndividuels,
      rendu: ({ tournois }) => formaterNombre(tournois, langue),
      numerique: true,
      triable: true,
      premierSens: 'desc',
    },
  ];

  return (
    <div className={`c-player-directory c-player-directory--${vue}`}>
      <ul role="list" className="c-player-directory__liste">
        {joueurs.map(({ slug, pseudo, nom, image, departement, teams, jeux }) => (
          <li key={slug}>
            <Card
              type="joueur"
              niveau={2}
              langue={langue}
              href={adresse(slug)}
              pseudo={pseudo}
              nom={nom ?? undefined}
              departement={departement?.nom}
              team={teams.map(nommer).join(', ')}
              jeux={jeux.map(({ nom }) => nom)}
              image={vignette(image, '52px')}
            />
          </li>
        ))}
      </ul>
      {vue === 'tableau' && (
        <div className="c-player-directory__tableau">
          <Table
            id="annuaire-joueurs"
            langue={langue}
            chemin={chemin}
            parametres={parametres}
            legende={textes.joueurs.legende}
            colonnes={colonnes}
            lignes={joueurs}
            cleLigne={({ slug }) => slug}
            tri={tri}
          />
        </div>
      )}
    </div>
  );
}
