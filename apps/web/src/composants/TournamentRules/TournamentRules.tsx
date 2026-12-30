import type { ReactNode } from 'react';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import { choisir } from '@/i18n/dictionnaire';
import ficheTournoiEn from '@/i18n/dictionnaires/fiche-tournoi.en';
import ficheTournoiFr from '@/i18n/dictionnaires/fiche-tournoi.fr';
import type { Langue } from '@/i18n/langues';
import { Button } from '../Button/Button';
import { formaterTaille } from '../DocumentList/taille';
import './tournament-rules.scss';

type Reglement = FicheTournoi['reglement'];

/** Faux : la page n'écrit pas le titre du bloc. */
export function aUnReglement({ points, document }: Reglement): boolean {
  return points.length > 0 || document !== null;
}

type Proprietes = { reglement: Reglement; langue: Langue; lang?: Langue };

/** Points du règlement et document complet. `lang` : la langue des points, si autre que la page. */
export function TournamentRules({ reglement, langue, lang }: Proprietes): ReactNode {
  if (!aUnReglement(reglement)) return null;
  const t = choisir(langue, { fr: ficheTournoiFr, en: ficheTournoiEn }).reglement;
  const { points, document } = reglement;

  return (
    <div className="c-tournament-rules">
      {points.length > 0 && (
        <ol className="c-tournament-rules__points" role="list" lang={lang}>
          {points.map((point, rang) => (
            <li key={rang}>{point}</li>
          ))}
        </ol>
      )}
      {document && (
        <Button
          variante="tertiaire"
          className="c-tournament-rules__document"
          href={document.adresse}
          download
          hrefLang={document.langue_fichier}
        >
          {[
            t.complet,
            `${document.format} ${formaterTaille(document.taille, langue)}`,
            document.langue_fichier !== langue && t.langueFichier[document.langue_fichier],
          ]
            .filter(Boolean)
            .join(' · ')}
        </Button>
      )}
    </div>
  );
}
