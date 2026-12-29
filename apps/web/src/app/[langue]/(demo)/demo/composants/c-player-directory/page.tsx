import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { LigneJoueur } from '@/api/annuaires';
import { AlphabetIndex } from '@/composants/AlphabetIndex/AlphabetIndex';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { lirePage } from '@/composants/Pagination/pages';
import { Pagination } from '@/composants/Pagination/Pagination';
import { PlayerDirectory } from '@/composants/PlayerDirectory/PlayerDirectory';
import { lireTri } from '@/composants/Table/tri';
import { ViewSwitch } from '@/composants/ViewSwitch/ViewSwitch';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { DEPARTEMENTS, JEUX, JOUEURS, TEAMS } from './donnees';
import './demo-player-directory.scss';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-player-directory';
const PAR_PAGE = 2;
const textesDe = { fr: annuairesFr, en: annuairesEn };

/** Ce que fera l'API : sans accents ni casse */
const plier = (texte: string) =>
  texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
const initiale = ({ pseudo }: LigneJoueur) => {
  const lettre = plier(pseudo).charAt(0).toUpperCase();
  return /[A-Z]/.test(lettre) ? lettre : '#';
};

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const titre = choisir(langue, textesDe).joueurs.legende;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoAnnuaireJoueurs({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe);
  const parametres = await searchParams;
  // Une valeur inconnue est ignorée
  const lire = (nom: string, connues: string[]) => {
    const valeur = premiere(parametres, nom) ?? '';
    return connues.includes(valeur) ? valeur : '';
  };

  const q = premiere(parametres, 'q') ?? '';
  const jeu = JEUX.find(({ slug }) => slug === premiere(parametres, 'jeu'));
  const departement = DEPARTEMENTS.find(({ cle }) => cle === premiere(parametres, 'departement'));
  const team = TEAMS.find(({ slug }) => slug === premiere(parametres, 'team'));
  const lettre = lire('lettre', [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#']);
  const vue = premiere(parametres, 'vue') === 'cartes' ? 'cartes' : 'tableau';
  const tri = lireTri(parametres, ['pseudo', 'tournois'], { colonne: 'pseudo', sens: 'asc' });

  // L'index suit les autres critères, pas la lettre choisie
  const mots = plier(q).split(/\s+/);
  const criblee = JOUEURS.filter(
    (j) =>
      mots.every((mot) => plier(`${j.pseudo} ${j.nom ?? ''}`).includes(mot)) &&
      (!jeu || j.jeux.includes(jeu)) &&
      (!departement || j.departement === departement) &&
      (!team || j.teams.includes(team)),
  );
  const trouves = criblee
    .filter((j) => !lettre || initiale(j) === lettre)
    .sort(
      (a, b) =>
        (tri.sens === 'asc' ? 1 : -1) *
        (tri.colonne === 'tournois' ? a.tournois - b.tournois : a.pseudo.localeCompare(b.pseudo, 'fr')),
    );
  const page = lirePage(parametres, Math.ceil(trouves.length / PAR_PAGE));
  const liste = { langue, chemin: CHEMIN, parametres };

  const puces = [
    jeu && { parametre: 'jeu', valeur: jeu.slug, libelle: jeu.nom },
    departement && { parametre: 'departement', valeur: departement.cle, libelle: departement.nom },
    team && { parametre: 'team', valeur: team.slug, libelle: `[${team.tag}] ${team.nom}` },
    // Sous 1024 px, la rangée de l'index repart du début : sans puce, rien ne dirait quelle lettre filtre
    lettre
      ? {
          parametre: 'lettre',
          valeur: lettre,
          libelle: lettre === '#' ? textes.index.autres : textes.index.puce(lettre),
        }
      : undefined,
  ].filter((puce) => puce !== undefined);

  return (
    <PageDemo titre={textes.joueurs.legende} langue={langue}>
      <Exemple titre={textes.joueurs.total(String(JOUEURS.length), JOUEURS.length)}>
        <div className="p-demo-annuaire">
          <div className="p-demo-annuaire__barre">
            <div className="p-demo-annuaire__outils">
              <DirectoryFilters
                {...liste}
                recherche={{ valeur: q, libelle: textes.recherche.joueurs }}
                filtres={[
                  {
                    parametre: 'jeu',
                    libelle: textes.filtres.jeu,
                    tous: textes.filtres.tousJeux,
                    valeur: jeu?.slug ?? '',
                    choix: JEUX.map(({ slug, nom }) => ({ valeur: slug, libelle: nom })),
                  },
                  {
                    parametre: 'departement',
                    libelle: textes.filtres.departement,
                    tous: textes.filtres.tousDepartements,
                    valeur: departement?.cle ?? '',
                    choix: DEPARTEMENTS.map(({ cle, nom }) => ({ valeur: cle, libelle: nom })),
                  },
                  {
                    parametre: 'team',
                    libelle: textes.filtres.team,
                    tous: textes.filtres.toutesTeams,
                    valeur: team?.slug ?? '',
                    choix: TEAMS.map(({ slug, nom }) => ({ valeur: slug, libelle: nom })),
                  },
                ]}
                tris={Object.entries(textes.tri.joueurs).map(([valeur, libelle]) => ({ valeur, libelle }))}
              />
              <ViewSwitch {...liste} vue={vue} defaut="tableau" />
            </div>
            <FilterChips {...liste} filtres={puces} />
          </div>
          <div className="p-demo-annuaire__index">
            <AlphabetIndex {...liste} lettres={[...new Set(criblee.map(initiale))]} courante={lettre} />
          </div>
          <div className="p-demo-annuaire__resultats">
            {trouves.length === 0 && <p>{q ? textes.joueurs.aucunPour(q) : textes.joueurs.aucun}</p>}
            <PlayerDirectory
              {...liste}
              joueurs={trouves.slice((page - 1) * PAR_PAGE, page * PAR_PAGE)}
              vue={vue}
              tri={tri}
              adresse={(slug) => (slug === 'mawuena' ? undefined : '#')}
            />
            <Pagination
              {...liste}
              page={page}
              parPage={PAR_PAGE}
              total={trouves.length}
              nomTotal={textes.joueurs.nomTotal(trouves.length)}
            />
          </div>
        </div>
      </Exemple>
    </PageDemo>
  );
}
