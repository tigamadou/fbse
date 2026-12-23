import type { ReactNode } from 'react';
import { choisir } from '@/i18n/dictionnaire';
import listesEn from '@/i18n/dictionnaires/listes.en';
import listesFr from '@/i18n/dictionnaires/listes.fr';
import { formaterNombre } from '@/i18n/formats';
import { type Langue, localiser } from '@/i18n/langues';
import { adresseAvec, type Parametres } from '../FilterChips/adresse';
import { pagesAffichees } from './pages';
import './pagination.scss';

type Proprietes = {
  langue: Langue;
  /** Sans préfixe de langue */
  chemin: string;
  parametres: Parametres;
  page: number;
  parPage: number;
  /** Nombre d'éléments, toutes pages confondues */
  total: number;
  /** « joueurs », déjà traduit */
  nomTotal: string;
};

/** Résumé et liens de pages. */
export function Pagination({ langue, chemin, parametres, page, parPage, total, nomTotal }: Proprietes): ReactNode {
  if (total <= 0) return null;
  const textes = choisir(langue, { fr: listesFr, en: listesEn }).pagination;
  const totalPages = Math.ceil(total / parPage);
  const courante = Math.min(Math.max(page, 1), totalPages);
  const nombre = (n: number) => formaterNombre(n, langue);
  const debut = (courante - 1) * parPage + 1;
  const fin = Math.min(courante * parPage, total);
  // La première page n'a pas de paramètre : une seule adresse par contenu
  const adresse = (n: number) =>
    localiser(langue, adresseAvec(chemin, parametres, { page: n === 1 ? null : String(n) }));

  const fleche = (cible: number, signe: string, nom: string) =>
    cible >= 1 && cible <= totalPages ? (
      <a className="c-pagination__case" href={adresse(cible)} aria-label={nom}>
        {signe}
      </a>
    ) : (
      <span className="c-pagination__case c-pagination__case--inactive" aria-hidden="true">
        {signe}
      </span>
    );

  return (
    <div className="c-pagination">
      <p className="c-pagination__resume">
        {`${nombre(debut)}–${nombre(fin)} ${textes.sur} ${nombre(total)} ${nomTotal}`}
      </p>
      {totalPages > 1 && (
        <nav className="c-pagination__nav" aria-label={textes.nom}>
          <ul role="list" className="c-pagination__liste">
            <li>{fleche(courante - 1, '←', textes.precedente)}</li>
            <li className="c-pagination__court">{`${textes.page} ${nombre(courante)} ${textes.sur} ${nombre(totalPages)}`}</li>
            {pagesAffichees(courante, totalPages).map((numero, rang) => (
              <li key={numero === 'ellipse' ? `ellipse-${rang}` : numero} className="c-pagination__numero">
                {numero === 'ellipse' ? (
                  <span className="c-pagination__case">…</span>
                ) : (
                  <a
                    className="c-pagination__case"
                    href={adresse(numero)}
                    aria-label={`${textes.page} ${nombre(numero)}`}
                    aria-current={numero === courante ? 'page' : undefined}
                  >
                    {nombre(numero)}
                  </a>
                )}
              </li>
            ))}
            <li>{fleche(courante + 1, '→', textes.suivante)}</li>
          </ul>
        </nav>
      )}
    </div>
  );
}
