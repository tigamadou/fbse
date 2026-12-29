import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { LigneTeam } from '@/api/annuaires';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { DirectoryFilters } from '@/composants/DirectoryFilters/DirectoryFilters';
import { type Parametres, premiere } from '@/composants/FilterChips/adresse';
import { FilterChips } from '@/composants/FilterChips/FilterChips';
import { lirePage } from '@/composants/Pagination/pages';
import { Pagination } from '@/composants/Pagination/Pagination';
import { lireTri, type Tri } from '@/composants/Table/tri';
import { TeamDirectory } from '@/composants/TeamDirectory/TeamDirectory';
import { ViewSwitch } from '@/composants/ViewSwitch/ViewSwitch';
import { choisir } from '@/i18n/dictionnaire';
import annuairesEn from '@/i18n/dictionnaires/annuaires.en';
import annuairesFr from '@/i18n/dictionnaires/annuaires.fr';
import { estLangue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { AFFILIEES, DEPARTEMENTS, JEUX, TEAMS } from './donnees';
import './demo-team-directory.scss';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/demo/composants/c-team-directory';
const PAR_PAGE = 2;
const textesDe = { fr: annuairesFr, en: annuairesEn };

/** Ce que fera l'API : sans accents ni casse */
const plier = (texte: string) =>
  texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Les teams sans date de création restent à la fin, dans les deux sens. */
function comparer({ colonne, sens }: Tri) {
  const ordre = sens === 'asc' ? 1 : -1;
  return (a: LigneTeam, b: LigneTeam) => {
    if (colonne === 'nom') return ordre * a.nom.localeCompare(b.nom, 'fr');
    if (colonne === 'tournois') return ordre * (a.tournois - b.tournois);
    if (!a.creation || !b.creation) return Number(!a.creation) - Number(!b.creation);
    return ordre * a.creation.localeCompare(b.creation);
  };
}

export async function generateMetadata({ params }: Pick<Proprietes, 'params'>): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const titre = choisir(langue, textesDe).teams.legende;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoAnnuaireTeams({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, textesDe);
  const parametres = await searchParams;

  // Une valeur inconnue est ignorée
  const q = premiere(parametres, 'q') ?? '';
  const jeu = JEUX.find(({ slug }) => slug === premiere(parametres, 'jeu'));
  const villes = [...new Set(TEAMS.map(({ ville }) => ville))].sort((a, b) => a.localeCompare(b, 'fr'));
  const ville = villes.find((v) => v === premiere(parametres, 'ville'));
  const departement = DEPARTEMENTS.find(({ cle }) => cle === premiere(parametres, 'departement'));
  const clubs = [
    { valeur: 'affilie', libelle: textes.filtres.affilie },
    { valeur: 'non-affilie', libelle: textes.filtres.nonAffilie },
  ];
  const club = clubs.find(({ valeur }) => valeur === premiere(parametres, 'club'));
  const vue = premiere(parametres, 'vue') === 'tableau' ? 'tableau' : 'cartes';
  const tri = lireTri(parametres, ['nom', 'anciennete', 'tournois'], { colonne: 'nom', sens: 'asc' });

  const trouvees = TEAMS.filter(
    (t) =>
      plier(`${t.nom} ${t.tag}`).includes(plier(q)) &&
      (!jeu || t.jeux.includes(jeu)) &&
      (!ville || t.ville === ville) &&
      (!departement || t.departement === departement) &&
      (!club || AFFILIEES.includes(t.slug) === (club.valeur === 'affilie')),
  ).sort(comparer(tri));
  const page = lirePage(parametres, Math.ceil(trouvees.length / PAR_PAGE));
  const liste = { langue, chemin: CHEMIN, parametres };

  const puces = [
    jeu && { parametre: 'jeu', valeur: jeu.slug, libelle: jeu.nom },
    ville ? { parametre: 'ville', valeur: ville, libelle: ville } : undefined,
    departement && { parametre: 'departement', valeur: departement.cle, libelle: departement.nom },
    club && { parametre: 'club', ...club },
  ].filter((puce) => puce !== undefined);

  return (
    <PageDemo titre={textes.teams.legende} langue={langue}>
      <Exemple titre={textes.teams.total(String(TEAMS.length), TEAMS.length)}>
        <div className="p-demo-teams">
          <div className="p-demo-teams__outils">
            <DirectoryFilters
              {...liste}
              recherche={{ valeur: q, libelle: textes.recherche.teams }}
              filtres={[
                {
                  parametre: 'jeu',
                  libelle: textes.filtres.jeu,
                  tous: textes.filtres.tousJeux,
                  valeur: jeu?.slug ?? '',
                  choix: JEUX.map(({ slug, nom }) => ({ valeur: slug, libelle: nom })),
                },
                {
                  parametre: 'ville',
                  libelle: textes.filtres.ville,
                  tous: textes.filtres.toutesVilles,
                  valeur: ville ?? '',
                  choix: villes.map((v) => ({ valeur: v, libelle: v })),
                },
                {
                  parametre: 'departement',
                  libelle: textes.filtres.departement,
                  tous: textes.filtres.tousDepartements,
                  valeur: departement?.cle ?? '',
                  choix: DEPARTEMENTS.map(({ cle, nom }) => ({ valeur: cle, libelle: nom })),
                },
                {
                  parametre: 'club',
                  libelle: textes.filtres.club,
                  tous: textes.filtres.tousClubs,
                  valeur: club?.valeur ?? '',
                  choix: clubs,
                },
              ]}
              tris={Object.entries(textes.tri.teams).map(([valeur, libelle]) => ({ valeur, libelle }))}
            />
            <ViewSwitch {...liste} vue={vue} defaut="cartes" />
          </div>
          <FilterChips {...liste} filtres={puces} />
          {trouvees.length === 0 && <p>{q ? textes.teams.aucunPour(q) : textes.teams.aucun}</p>}
          <TeamDirectory
            {...liste}
            teams={trouvees.slice((page - 1) * PAR_PAGE, page * PAR_PAGE)}
            vue={vue}
            tri={tri}
            adresse={(slug) => (slug === 'dassa' ? undefined : '#')}
          />
          <Pagination
            {...liste}
            page={page}
            parPage={PAR_PAGE}
            total={trouvees.length}
            nomTotal={textes.teams.nomTotal(trouvees.length)}
          />
        </div>
      </Exemple>
    </PageDemo>
  );
}
