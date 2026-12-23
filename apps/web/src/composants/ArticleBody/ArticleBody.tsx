import type { ReactNode } from 'react';
import type { Bloc } from '@/api/contenus';
import type { Langue } from '@/i18n/langues';
import { TexteRiche } from './TexteRiche';

function rendreBloc(bloc: Bloc, cle: number, langue: Langue): ReactNode {
  switch (bloc.type) {
    case 'paragraphe':
      return (
        <p key={cle} className="c-article-body__paragraphe">
          <TexteRiche segments={bloc.texte} langue={langue} />
        </p>
      );
    case 'intertitre': {
      const Titre = bloc.niveau === 3 ? 'h3' : 'h2';
      const variante = bloc.niveau === 3 ? ' c-article-body__intertitre--3' : '';
      return (
        <Titre key={cle} className={`c-article-body__intertitre${variante}`}>
          {bloc.texte}
        </Titre>
      );
    }
    case 'citation':
      return (
        <figure key={cle} className="c-article-body__citation">
          <blockquote>
            <p>
              <TexteRiche segments={bloc.texte} langue={langue} />
            </p>
          </blockquote>
          {bloc.auteur && <figcaption>{`— ${bloc.auteur}`}</figcaption>}
        </figure>
      );
    case 'liste': {
      const Liste = bloc.numerotee ? 'ol' : 'ul';
      return (
        <Liste key={cle} className="c-article-body__liste">
          {bloc.elements.map((element, rang) => (
            <li key={rang}>
              <TexteRiche segments={element} langue={langue} />
            </li>
          ))}
        </Liste>
      );
    }
    default:
      return null;
  }
}

/** Corps d'un article : des blocs de données, jamais de HTML venu de la base. */
export function ArticleBody({ blocs, langue }: { blocs: Bloc[]; langue: Langue }): ReactNode {
  // Clés par rang : la liste est figée
  return <div className="c-article-body">{blocs.map((bloc, rang) => rendreBloc(bloc, rang, langue))}</div>;
}
