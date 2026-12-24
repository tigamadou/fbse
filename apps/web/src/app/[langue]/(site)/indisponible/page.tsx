import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { ErrorState } from '@/composants/ErrorState/ErrorState';
import { choisir } from '@/i18n/dictionnaire';
import erreursEn from '@/i18n/dictionnaires/erreurs.en';
import erreursFr from '@/i18n/dictionnaires/erreurs.fr';
import { estLangue, type Langue } from '@/i18n/langues';
import { ENTETE_CHEMIN } from '@/proxy';
import '../erreurs.scss';

type Proprietes = { params: Promise<{ langue: string }> };

const textes = (langue: Langue) => choisir(langue, { fr: erreursFr, en: erreursEn }).indisponible;

export async function generateMetadata({ params }: Proprietes): Promise<Metadata> {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();

  // Sans adresse canonique : la page répond à la place d'une autre
  return { title: `${textes(langue).titre} — FBSE`, robots: { index: false, follow: false } };
}

/** « ?c=1&c=2 » donne les deux valeurs : un filtre répété survit à « Réessayer ». */
function parametresDe(requete: string): Record<string, string[]> {
  const recherche = new URLSearchParams(requete);
  return Object.fromEntries([...new Set(recherche.keys())].map((cle) => [cle, recherche.getAll(cle)]));
}

/** Affichée par le proxy, avec le statut 503, à l'adresse d'une fiche dont l'état n'a pas pu être lu. */
export default async function Indisponible({ params }: Proprietes) {
  const { langue } = await params;
  if (!estLangue(langue)) notFound();
  const { titre, cause, explication } = textes(langue);
  const demandee = (await headers()).get(ENTETE_CHEMIN) ?? '/';
  // Découpé au premier « ? » : ce qui suit appartient à la requête
  const [chemin] = demandee.split('?', 1) as [string];
  const requete = demandee.slice(chemin.length + 1);

  return (
    <main className="l-section">
      <div className="l-container">
        <h1 className="p-erreur__titre">{titre}</h1>
        {ErrorState({ langue, chemin, parametres: parametresDe(requete), titre: cause, explication })}
      </div>
    </main>
  );
}
