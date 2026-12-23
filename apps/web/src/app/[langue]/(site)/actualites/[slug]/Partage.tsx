import type { ReactNode } from 'react';
import type { LienCourt } from '@/api/liens';
import { adresseComplete } from '@/composants/SharePanel/adresses';
import { canaux } from '@/composants/SharePanel/canaux';
import { SharePanel } from '@/composants/SharePanel/SharePanel';
import { choisir } from '@/i18n/dictionnaire';
import articleEn from '@/i18n/dictionnaires/article.en';
import articleFr from '@/i18n/dictionnaires/article.fr';
import type { Langue } from '@/i18n/langues';
import './article.scss';

/** Un seul élément à toutes les largeurs : barre en bas d'écran, puis colonne qui suit la lecture. */
export function Partage({ lien, langue }: { lien: LienCourt; langue: Langue }): ReactNode {
  const t = choisir(langue, { fr: articleFr, en: articleEn });

  return (
    <aside className="p-article__partage" aria-label={t.partageArticle}>
      <div className="p-article__partage-contenu">
        <p className="p-article__partage-titre" aria-hidden="true">
          {t.partager}
        </p>
        <ul className="p-article__canaux" role="list">
          {canaux(adresseComplete(lien), lien.titre).map(({ cle, sigle, nom, href }) => (
            <li key={cle} className={`p-article__canal-item p-article__canal-item--${cle}`}>
              <a
                className="p-article__canal"
                href={href}
                {...(cle !== 'email' && { target: '_blank', rel: 'noopener noreferrer' })}
              >
                <span className="p-article__canal-sigle" aria-hidden="true">
                  {sigle}
                </span>
                <span className="p-article__canal-nom">{cle === 'whatsapp' ? t.whatsapp : nom}</span>
              </a>
            </li>
          ))}
        </ul>
        <SharePanel lien={lien} langue={langue} declencheur="compact" />
      </div>
    </aside>
  );
}
