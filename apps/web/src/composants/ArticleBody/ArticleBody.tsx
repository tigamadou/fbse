import type { ReactNode } from 'react';
import type { Bloc } from '@/api/contenus';
import { Photo } from '@/composants/Photo/Photo';
import { choisir } from '@/i18n/dictionnaire';
import corpsEn from '@/i18n/dictionnaires/corps.en';
import corpsFr from '@/i18n/dictionnaires/corps.fr';
import type { Langue } from '@/i18n/langues';
import { TexteRiche } from './TexteRiche';
import './article-body.scss';

type Tableau = Extract<Bloc, { type: 'tableau' }>;

/** Le cadre défile au clavier quand le tableau dépasse la colonne : il est focalisable et nommé. */
function CadreTableau({ bloc, nom }: { bloc: Tableau; nom: string }): ReactNode {
  const classe = (rang: number) =>
    bloc.colonnes[rang]?.alignement === 'droite'
      ? 'c-article-body__cellule c-article-body__cellule--droite'
      : 'c-article-body__cellule';

  return (
    <div className="c-article-body__cadre" role="region" aria-label={nom} tabIndex={0}>
      <table className="c-article-body__tableau">
        <thead>
          <tr>
            {bloc.colonnes.map((colonne, rang) => (
              <th key={rang} scope="col" className={classe(rang)}>
                {colonne.titre}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bloc.lignes.map((ligne, numero) => (
            <tr key={numero}>
              {ligne.map((cellule, rang) => (
                <td key={rang} className={classe(rang)}>
                  {cellule}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function rendreBloc(bloc: Bloc, cle: number, langue: Langue, nomTableau: () => string): ReactNode {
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
    case 'tableau':
      return <CadreTableau key={cle} bloc={bloc} nom={nomTableau()} />;
    case 'image': {
      const legende = [bloc.legende, bloc.credit && `© ${bloc.credit}`].filter(Boolean).join(' ');
      return (
        <figure key={cle} className="c-article-body__image">
          <Photo
            image={bloc.image}
            description={bloc.description || undefined}
            sizes="(min-width: 768px) 680px, calc(100vw - 40px)"
          />
          {legende && <figcaption>{legende}</figcaption>}
        </figure>
      );
    }
    default:
      return null;
  }
}

/** Corps d'un article : des blocs de données, jamais de HTML venu de la base. */
export function ArticleBody({ blocs, langue }: { blocs: Bloc[]; langue: Langue }): ReactNode {
  const textes = choisir(langue, { fr: corpsFr, en: corpsEn });
  let tableaux = 0;
  const nomTableau = () => textes.tableau(++tableaux);

  // Clés par rang : la liste est figée
  return <div className="c-article-body">{blocs.map((bloc, rang) => rendreBloc(bloc, rang, langue, nomTableau))}</div>;
}
