import type { ReactNode } from 'react';
import type { Bureau } from '@/api/bureau';
import { choisir } from '@/i18n/dictionnaire';
import bureauEn from '@/i18n/dictionnaires/bureau.en';
import bureauFr from '@/i18n/dictionnaires/bureau.fr';
import type { Langue } from '@/i18n/langues';
import './org-chart.scss';

type Proprietes = {
  /** Nombre d'élus au bureau */
  membres: number;
  mandat: Bureau['mandat'];
  commissions: Bureau['commissions'];
  /** Nombre de départements dotés d'une ligue */
  departements: number;
  /** Celle de la page */
  langue: Langue;
};

const LARGEUR_DE_RANGEE = 4;

type Ligne = { classe: 'sur-titre' | 'nom' | 'detail'; texte: string };

/** Une case : deux lignes au plus, dans l'ordre où elles se lisent. */
function Noeud({
  variante,
  lignes,
  lang,
}: {
  variante: 'assemblee' | 'bureau' | 'branche';
  lignes: Ligne[];
  lang?: Langue;
}): ReactNode {
  return (
    <div className={`c-org-chart__noeud c-org-chart__noeud--${variante}`}>
      {lignes.map(({ classe, texte }) => (
        <span key={classe} className={`c-org-chart__${classe}`} lang={lang}>
          {texte}
        </span>
      ))}
    </div>
  );
}

/** Organigramme en liste imbriquée ; les traits sont dessinés par la feuille de style seule. */
export function OrgChart({ membres, mandat, commissions, departements, langue }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr: bureauFr, en: bureauEn });
  const nombre = commissions.length + (departements > 0 ? 1 : 0);
  const grille = nombre > LARGEUR_DE_RANGEE ? ' c-org-chart__branches--grille' : '';
  const branches = nombre > 0 && (
    <ul role="list" className={`c-org-chart__branches${grille}`}>
      {commissions.map((commission) => (
        <li key={commission.nom}>
          <Noeud
            variante="branche"
            // Texte non traduit : marqué pour les lecteurs d'écran
            lang={commission.langue === langue ? undefined : commission.langue}
            lignes={[
              { classe: 'nom', texte: commission.nom },
              ...(commission.role ? [{ classe: 'detail' as const, texte: commission.role }] : []),
            ]}
          />
        </li>
      ))}
      {departements > 0 && (
        <li>
          <Noeud
            variante="branche"
            lignes={[
              { classe: 'nom', texte: textes.ligues.titre },
              { classe: 'detail', texte: textes.departements(departements) },
            ]}
          />
        </li>
      )}
    </ul>
  );
  const elus = [textes.elus(membres), mandat && textes.mandat(mandat.debut, mandat.fin)].filter(Boolean).join(' · ');

  return (
    <ul role="list" className="c-org-chart" aria-label={textes.organigramme}>
      <li>
        <Noeud
          variante="assemblee"
          lignes={[
            { classe: 'sur-titre', texte: textes.souverain },
            { classe: 'nom', texte: textes.assemblee },
          ]}
        />
        {membres > 0 ? (
          <ul role="list">
            <li>
              <Noeud
                variante="bureau"
                lignes={[
                  { classe: 'sur-titre', texte: elus },
                  { classe: 'nom', texte: textes.bureau },
                ]}
              />
              {branches}
            </li>
          </ul>
        ) : (
          branches
        )}
      </li>
    </ul>
  );
}
