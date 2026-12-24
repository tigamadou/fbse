import { formaterMois } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import './timeline.scss';

/** `mois` : AAAA-MM ; `langue` : celle du titre et du texte */
export type DateCle = { mois: string; titre: string; texte: string; langue: Langue };

/** Frise des dates clés, dans l'ordre reçu. La dernière porte la pastille pleine. */
export function Timeline({ dates, langue }: { dates: DateCle[]; langue: Langue }) {
  if (dates.length === 0) return null;

  return (
    <ol role="list" className="c-timeline">
      {dates.map((date, rang) => {
        const lang = date.langue === langue ? undefined : date.langue;
        return (
          <li
            key={rang}
            className={
              rang === dates.length - 1 ? 'c-timeline__etape c-timeline__etape--derniere' : 'c-timeline__etape'
            }
          >
            <time className="c-timeline__date" dateTime={date.mois}>
              {formaterMois(date.mois, langue)}
            </time>
            <span className="c-timeline__repere" aria-hidden="true">
              <span className="c-timeline__pastille" />
              <span className="c-timeline__trait" />
            </span>
            <div className="c-timeline__contenu">
              <h3 className="c-timeline__titre" lang={lang}>
                {date.titre}
              </h3>
              <p className="c-timeline__texte" lang={lang}>
                {date.texte}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
