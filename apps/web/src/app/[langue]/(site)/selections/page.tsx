import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { type CriteresSelections, lireSelections, type Selections } from '@/api/selections';
import { CategoryFilter } from '@/composants/CategoryFilter/CategoryFilter';
import { Echeances } from '@/composants/Echeances/Echeances';
import { EmptyState } from '@/composants/EmptyState/EmptyState';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { LangNotice } from '@/composants/LangNotice/LangNotice';
import { Palmares } from '@/composants/Palmares/Palmares';
import { SelectionCard } from '@/composants/SelectionCard/SelectionCard';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import selectionsEn from '@/i18n/dictionnaires/selections.en';
import selectionsFr from '@/i18n/dictionnaires/selections.fr';
import { estLangue, type Langue, localiser } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { CATEGORIES, lireCriteres } from './criteres';
import './selections.scss';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/selections';
const textesDe = (langue: Langue) => choisir(langue, { fr: selectionsFr, en: selectionsEn });

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue);
  const { jeu, categorie } = lireCriteres(await searchParams);

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, { jeu, categorie }),
    titre,
    description,
    indexer: !jeu && !categorie,
  });
}

/** Bandeau au sigle, seul titre de la page. */
function Bandeau({ langue }: { langue: Langue }): ReactNode {
  const textes = textesDe(langue);
  return (
    <div className="p-selections__bandeau">
      <div className="l-container p-selections__bandeau-contenu">
        <div className="p-selections__presentation">
          <p className="p-selections__surtitre">{textes.surtitre}</p>
          <h1 className="p-selections__titre">{textes.titre}</h1>
          <p className="p-selections__chapo">{textes.chapo}</p>
          <p className="p-selections__chapo-court">{textes.chapoCourt}</p>
        </div>
        <p className="p-selections__sigle" aria-hidden="true">
          FBSE
        </p>
      </div>
    </div>
  );
}

type Contenu = { donnees: Selections; criteres: CriteresSelections; langue: Langue };

/** Mention, filtres, cartes, puis palmarès et compétitions que les filtres ne changent pas. */
function Resultats({ donnees, criteres, langue }: Contenu): ReactNode {
  const textes = textesDe(langue);
  const { jeux, selections, palmares, echeances } = donnees;
  const { categorie } = criteres;
  // Un code que l'API ne connaît pas n'a rien filtré
  const jeu = jeux.find(({ code }) => code === criteres.jeu)?.code;
  const filtree = Boolean(jeu || categorie);
  const filtre = (libelle: string, valeurs: CriteresSelections, actif: boolean) => ({
    libelle,
    href: localiser(langue, adresseAvec(CHEMIN, valeurs)),
    actif,
  });
  const nonTraduit = [...selections.flatMap(({ prochaine }) => prochaine ?? []), ...palmares, ...echeances].some(
    (element) => element.langue !== langue,
  );

  return (
    <>
      {nonTraduit && (
        <div className="l-container p-selections__mention">
          <LangNotice langue={langue} langueServie="fr" />
        </div>
      )}
      {(filtree || selections.length > 0) && (
        <div className="p-selections__barre">
          <div className="l-container p-selections__filtres">
            <CategoryFilter
              libelle={textes.filtreJeu}
              filtres={[
                filtre(textes.tousLesJeux, { categorie }, !jeu),
                ...jeux.map(({ nom, code }) => filtre(nom, { jeu: code, categorie }, code === jeu)),
              ]}
            />
            <div className="p-selections__categories">
              <CategoryFilter
                libelle={textes.filtreCategorie}
                filtres={[
                  filtre(textes.toutes, { jeu }, !categorie),
                  ...CATEGORIES.map((cle) =>
                    filtre(textes.categories[cle], { jeu, categorie: cle }, cle === categorie),
                  ),
                ]}
              />
            </div>
          </div>
        </div>
      )}
      <div className="l-container">
        {/* Toujours présent : une zone créée avec son texte n'est pas annoncée */}
        <p className="u-sr-only" role="status">
          {filtree ? textes.resultats(selections.length) : ''}
        </p>
        {selections.length > 0 && (
          <>
            <h2 className="u-sr-only">{textes.liste}</h2>
            <ul role="list" className="p-selections__grille">
              {selections.map((selection) => (
                <li key={selection.slug}>
                  <SelectionCard
                    selection={selection}
                    langue={langue}
                    href={adresseDisponible('selections', langue, selection.slug)}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
        {filtree && selections.length === 0 && (
          <EmptyState titre={textes.vide.titre} explication={textes.vide.explication} />
        )}
        {(palmares.length > 0 || echeances.length > 0) && (
          <div className="p-selections__listes">
            {palmares.length > 0 && (
              <section>
                <h2 className="p-selections__intertitre">{textes.palmares}</h2>
                <Palmares resultats={palmares} langue={langue} avecSelection />
              </section>
            )}
            {echeances.length > 0 && (
              <section>
                <h2 className="p-selections__intertitre">{textes.competitions}</h2>
                <Echeances echeances={echeances} langue={langue} avecSelection />
              </section>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default async function PageSelections({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const criteres = lireCriteres(await searchParams);
  const lecture = await lireSelections(criteres, langue);

  return (
    <main className="p-selections">
      <Bandeau langue={langue} />
      {lecture.etat === 'ok' ? (
        <Resultats donnees={lecture.selections} criteres={criteres} langue={langue} />
      ) : (
        <div className="l-container p-selections__panne">
          {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
          <meta name="robots" content="noindex" />
          <ErrorState
            langue={langue}
            chemin={CHEMIN}
            parametres={{ jeu: criteres.jeu, categorie: criteres.categorie }}
            titre={textes.panne.titre}
            explication={textes.panne.explication}
          />
        </div>
      )}
    </main>
  );
}
