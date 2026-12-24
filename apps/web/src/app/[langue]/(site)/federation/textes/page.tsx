import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { lireTextes } from '@/api/textes';
import { Breadcrumb } from '@/composants/Breadcrumb/Breadcrumb';
import { DocumentList } from '@/composants/DocumentList/DocumentList';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { adresseAvec, type Parametres } from '@/composants/FilterChips/adresse';
import { adresseDisponible } from '@/config/disponibilite';
import { choisir } from '@/i18n/dictionnaire';
import textesEn from '@/i18n/dictionnaires/textes.en';
import textesFr from '@/i18n/dictionnaires/textes.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { metadonnees } from '@/i18n/metadonnees';
import { lireCriteres } from './criteres';
import './textes.scss';

type Proprietes = { params: Promise<{ langue: string }>; searchParams: Promise<Parametres> };

const CHEMIN = '/federation/textes';
const textesDe = (langue: Langue) => choisir(langue, { fr: textesFr, en: textesEn });

export async function generateMetadata({ params, searchParams }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, description } = textesDe(langue);
  const { famille, q } = lireCriteres(await searchParams);

  return metadonnees({
    langue,
    chemin: adresseAvec(CHEMIN, { famille, q }),
    titre,
    description,
    indexer: !famille && !q,
  });
}

export default async function TextesOfficiels({ params, searchParams }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const textes = textesDe(langue);
  const criteres = lireCriteres(await searchParams);
  const lecture = await lireTextes(criteres, langue);
  const { famille, q } = criteres;

  return (
    <main className="p-textes">
      <div className="l-container">
        <Breadcrumb
          libelle={textes.filAriane}
          etapes={[
            { libelle: textes.federation, href: adresseDisponible('federation', langue) },
            { libelle: textes.titre },
          ]}
        />
        <div className="p-textes__tete">
          <h1 className="p-textes__titre">{textes.titre}</h1>
          {lecture.etat === 'ok' && <p className="p-textes__total">{textes.total(lecture.textes.total)}</p>}
        </div>
        {lecture.etat === 'ok' ? (
          <>
            {/* Toujours présent : une zone créée avec son texte n'est pas annoncée */}
            <p className="u-sr-only" role="status">
              {famille || q ? textes.total(lecture.textes.total) : ''}
            </p>
            <DocumentList
              langue={langue}
              chemin={CHEMIN}
              documents={lecture.textes.documents}
              familles={lecture.textes.familles}
              famille={famille}
              q={q}
            />
          </>
        ) : (
          <>
            {/* Panne survenue après le contrôle du proxy : réponse 200, à ne pas indexer */}
            <meta name="robots" content="noindex" />
            <ErrorState
              langue={langue}
              chemin={CHEMIN}
              parametres={{ famille, q }}
              titre={textes.panne.titre}
              explication={textes.panne.explication}
            />
          </>
        )}
      </div>
    </main>
  );
}
