import type { ReactNode } from 'react';
import type { Adresse, LigneTeam, Liste } from '@/api/annuaires';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { formaterMois, formaterNombre } from '@/i18n/formats';
import { Card } from '../Card/Card';
import { vignette } from '../Card/vignette';
import { type Colonne, Table } from '../Table/Table';
import type { Tri } from '../Table/tri';
import type { Vue } from '../ViewSwitch/ViewSwitch';
import './team-directory.scss';

type Proprietes = Liste & { teams: LigneTeam[]; vue: Vue; tri: Tri; adresse: Adresse };

/** Cellule sans donnée : un tiret à l'œil, les mots à l'oreille. */
const absent = (texte: string) => (
  <>
    <span aria-hidden="true">—</span>
    <span className="u-sr-only">{texte}</span>
  </>
);

/** Annuaire des teams. Il ne trie ni ne filtre ; sans team, les états vides sont à la page. */
export function TeamDirectory({ langue, chemin, parametres, teams, vue, tri, adresse }: Proprietes): ReactNode {
  if (teams.length === 0) return null;
  const textes = choisir(langue, { fr: annuairesFr, en: annuairesEn });
  const nommer = ({ jeux }: LigneTeam) => jeux.map(({ nom }) => nom).join(' · ');

  const colonnes: Colonne<LigneTeam>[] = [
    {
      cle: 'tag',
      titre: textes.colonnes.tag,
      rendu: ({ tag }) => <span className="c-team-directory__tag">{tag}</span>,
    },
    {
      cle: 'nom',
      titre: textes.colonnes.nom,
      rendu: ({ slug, nom }) => {
        const href = adresse(slug);
        return href ? (
          <a className="c-team-directory__lien" href={href}>
            {nom}
          </a>
        ) : (
          <span>{nom}</span>
        );
      },
      triable: true,
      enTeteLigne: true,
      fort: true,
    },
    { cle: 'jeux', titre: textes.colonnes.jeux, rendu: (team) => nommer(team) || absent(textes.absent.jeux) },
    { cle: 'ville', titre: textes.colonnes.ville, rendu: ({ ville }) => ville },
    {
      cle: 'membres',
      titre: textes.colonnes.membres,
      rendu: ({ membres }) => formaterNombre(membres, langue),
      numerique: true,
    },
    {
      // La clé est celle du tri
      cle: 'anciennete',
      titre: textes.colonnes.creation,
      rendu: ({ creation }) =>
        creation ? <time dateTime={creation}>{formaterMois(creation, langue)}</time> : absent(textes.absent.creation),
      triable: true,
    },
    {
      cle: 'tournois',
      titre: textes.colonnes.tournois,
      rendu: ({ tournois }) => formaterNombre(tournois, langue),
      numerique: true,
      triable: true,
      premierSens: 'desc',
    },
  ];

  return (
    <div className={`c-team-directory c-team-directory--${vue}`}>
      <ul role="list" className="c-team-directory__liste">
        {teams.map((team) => (
          <li key={team.slug}>
            <Card
              type="team"
              niveau={2}
              langue={langue}
              href={adresse(team.slug)}
              nom={team.nom}
              tag={team.tag}
              jeu={nommer(team)}
              ville={team.ville}
              membres={team.membres}
              image={vignette(team.logo, '52px')}
            />
          </li>
        ))}
      </ul>
      {vue === 'tableau' && (
        <div className="c-team-directory__tableau">
          <Table
            id="annuaire-teams"
            langue={langue}
            chemin={chemin}
            parametres={parametres}
            legende={textes.teams.legende}
            colonnes={colonnes}
            lignes={teams}
            cleLigne={({ slug }) => slug}
            tri={tri}
          />
        </div>
      )}
    </div>
  );
}
