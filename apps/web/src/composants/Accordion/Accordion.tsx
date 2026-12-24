import type { Langue } from '@/i18n/langues';
import './accordion.scss';

type Element = { question: string; reponse: string; lang?: Langue };

/** Questions dépliables, sans script : le même `nom` n'en laisse qu'une ouverte à la fois. La première l'est. */
export function Accordion({ nom, elements }: { nom: string; elements: Element[] }) {
  if (elements.length === 0) return null;

  return (
    <div className="c-accordion">
      {elements.map(({ question, reponse, lang }, rang) => (
        <details key={rang} className="c-accordion__element" name={nom} open={rang === 0} lang={lang}>
          <summary className="c-accordion__resume">
            <span className="c-accordion__question">{question}</span>
          </summary>
          <p className="c-accordion__reponse">{reponse}</p>
        </details>
      ))}
    </div>
  );
}
