import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Camp, FormatPhase, LigneGroupe } from '@/api/bracket';
import { Exemple, PageDemo } from '@/composants/Demo/Demo';
import { GroupTable } from '@/composants/GroupTable/GroupTable';
import { choisir } from '@/i18n/dictionnaire';
import en from '@/i18n/dictionnaires/bracket.en';
import fr from '@/i18n/dictionnaires/bracket.fr';
import { estLangue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { joueur } from '../c-bracket-match/donnees';

type Proprietes = { params: Promise<{ langue: string }> };

const CHEMIN = '/demo/composants/c-group-table';

/** [nom, joués, gagnés, nuls, perdus, manches gagnées, manches perdues] */
type Resultat = [string, number, number, number, number, number, number];

const lignes = (resultats: Resultat[]): LigneGroupe[] =>
  resultats.map(([nom, joues, gagnes, nuls, perdus, pour, contre], i) => ({
    rang: i + 1,
    camp: joueur(nom, i + 1),
    joues,
    gagnes,
    nuls,
    perdus,
    manches: [pour, contre],
    points: 3 * gagnes + nuls,
    aleatoire: false,
  }));

const CHAMPIONNAT = lignes([
  ['Kpakpato', 5, 4, 1, 0, 9, 1],
  ['Zangbéto', 5, 3, 1, 1, 7, 3],
  ['Ayaba', 5, 2, 2, 1, 6, 4],
  ['Mawuena', 5, 1, 2, 2, 4, 6],
  ['Sèna', 5, 1, 0, 4, 3, 8],
  ['Un_pseudo_de_quarante_caracteres_exacts_', 5, 0, 0, 5, 1, 10],
]);

const POULE = lignes([
  ['Hadoken229', 7, 7, 0, 0, 14, 2],
  ['Agossou', 7, 5, 0, 2, 11, 6],
  ['Tchokpon', 7, 4, 0, 3, 9, 8],
  ['Kéké', 7, 4, 0, 3, 9, 8],
  ['Dah_Fist', 7, 3, 0, 4, 8, 9],
  ['Gbèto', 7, 3, 0, 4, 7, 10],
  ['Lokossa_K', 7, 2, 0, 5, 5, 11],
  ['Vignon', 7, 0, 0, 7, 2, 14],
]).map((ligne) => ({
  ...ligne,
  camp: ligne.rang === 2 ? ({ genre: 'masque' } satisfies Camp) : ligne.camp,
  aleatoire: ligne.rang === 3 || ligne.rang === 4,
}));

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre } = choisir(langue, { fr, en }).demo.groupe;

  return metadonnees({ langue, chemin: CHEMIN, titre, indexer: false });
}

export default async function DemoTableauPoule({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = choisir(langue, { fr, en }).demo.groupe;
  // Une adresse de la démonstration elle-même : aucun lien vers une page absente
  const adresseCamp = (camp: Camp) =>
    camp.genre === 'joueur' ? `${localiser(langue, CHEMIN)}?participant=${camp.slug}` : undefined;

  const cas: { cle: 'championnat' | 'poule'; format: FormatPhase; numero: number; lignes: LigneGroupe[] }[] = [
    { cle: 'championnat', format: 'championnat', numero: 1, lignes: CHAMPIONNAT },
    // Un autre numéro : les identifiants restent uniques dans la page
    { cle: 'poule', format: 'poules', numero: 2, lignes: POULE },
  ];

  return (
    <PageDemo titre={textes.titre} langue={langue}>
      {cas.map(({ cle, format, numero, lignes: resultats }) => (
        <Exemple key={cle} titre={textes[cle]}>
          <div data-cas={cle}>
            <GroupTable
              groupe={{ numero, qualifies: cle === 'poule' ? 2 : 0, lignes: resultats }}
              format={format}
              langue={langue}
              adresseCamp={adresseCamp}
            />
          </div>
        </Exemple>
      ))}
    </PageDemo>
  );
}
