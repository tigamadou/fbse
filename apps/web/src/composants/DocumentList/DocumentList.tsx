import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Document, Famille, Textes } from '@/api/textes';
import { choisir } from '@/i18n/dictionnaire';
import textesEn from '@/i18n/dictionnaires/textes.en';
import textesFr from '@/i18n/dictionnaires/textes.fr';
import { formaterDate } from '@/i18n/formats';
import { type Langue, localiser } from '@/i18n/langues';
import { EmptyState } from '../EmptyState/EmptyState';
import { adresseAvec } from '../FilterChips/adresse';
import { LangNotice } from '../LangNotice/LangNotice';
import { SearchBox } from '../SearchBox/SearchBox';
import { formaterTaille } from './taille';
import './document-list.scss';

type Proprietes = {
  langue: Langue;
  /** Page qui porte la liste, sans préfixe de langue */
  chemin: string;
  documents: Document[];
  familles: Textes['familles'];
  famille?: Famille;
  q?: string;
};

/** Une ligne : un seul lien vers le fichier, qui dit format et taille. */
function Ligne({ document, langue }: { document: Document; langue: Langue }): ReactNode {
  const textes = choisir(langue, { fr: textesFr, en: textesEn });

  return (
    // « a » et non « Link » : un fichier, pas une page. Les espaces séparent les mots du nom accessible.
    <a className="c-document-list__lien" href={document.adresse} download hrefLang={document.langue_fichier}>
      <span className="c-document-list__format">{document.format}</span>{' '}
      <span className="c-document-list__titre" lang={document.langue === langue ? undefined : document.langue}>
        {document.titre}
      </span>{' '}
      <span className="c-document-list__infos">
        {document.version && <span className="c-document-list__version">v{document.version}</span>}{' '}
        <span className="c-document-list__date">
          {textes.adopte}{' '}
          <time dateTime={document.adopte_le}>{formaterDate(new Date(document.adopte_le), langue)}</time>
        </span>{' '}
        <span className="c-document-list__taille">{formaterTaille(document.taille, langue)}</span>{' '}
        {langue === 'en' && (
          <span className="c-document-list__langue">{textes.langueFichier[document.langue_fichier]}</span>
        )}
      </span>{' '}
      <span className="c-document-list__action">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M12 4v12M7 11l5 5 5-5M5 20h14" />
        </svg>
        <span className="c-document-list__telecharger">{textes.telecharger}</span>
      </span>
    </a>
  );
}

/** Textes groupés par famille, avec recherche et filtre : des liens et un formulaire, utilisables sans JavaScript. */
export function DocumentList({ langue, chemin, documents, familles, famille, q }: Proprietes): ReactNode {
  const textes = choisir(langue, { fr: textesFr, en: textesEn });
  const filtree = Boolean(famille || q);

  if (documents.length === 0 && !filtree) {
    return (
      <div className="c-document-list">
        <EmptyState titre={textes.aucun.titre} explication={textes.aucun.explication} />
      </div>
    );
  }

  const cles = Object.keys(textes.familles) as Famille[];
  const comptes = new Map(familles.map(({ cle, total }) => [cle, total]));
  const filtres = [
    { cle: undefined, nom: textes.tous, total: familles.reduce((somme, { total }) => somme + total, 0) },
    ...cles
      .filter((cle) => comptes.get(cle) || cle === famille)
      .map((cle) => ({ cle, nom: textes.familles[cle], total: comptes.get(cle) ?? 0 })),
  ];
  const groupes = cles
    .map((cle) => ({ cle, documents: documents.filter((document) => document.famille === cle) }))
    .filter((groupe) => groupe.documents.length > 0);

  return (
    <div className="c-document-list">
      <SearchBox
        action={localiser(langue, chemin)}
        libelle={textes.recherche.libelle}
        bouton={textes.recherche.bouton}
        valeur={q}
        caches={famille ? { famille } : undefined}
      />
      <nav className="c-document-list__familles" aria-label={textes.filtres}>
        <ul role="list" className="c-document-list__filtres">
          {filtres.map(({ cle, nom, total }) => (
            <li key={cle ?? 'tous'}>
              {/* Sans préchargement : il pèserait dans le poids de la page */}
              <Link
                className="c-document-list__filtre"
                // Un filtre garde la recherche
                href={localiser(langue, adresseAvec(chemin, { famille: cle, q }))}
                scroll={false}
                prefetch={false}
                aria-current={cle === famille ? 'true' : undefined}
              >
                {nom} <span className="c-document-list__compte">{total}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="c-document-list__resultats">
        {/* Une mention pour la liste entière ; chaque titre non traduit porte sa langue */}
        {documents.some((document) => document.langue !== langue) && <LangNotice langue={langue} langueServie="fr" />}
        {documents.length === 0 ? (
          <EmptyState
            titre={q ? textes.vide.recherche(q) : textes.vide.famille}
            explication={textes.vide.explication}
            action={{ libelle: textes.vide.action, href: localiser(langue, chemin) }}
          />
        ) : (
          <div className="c-document-list__groupes">
            {groupes.map((groupe) => (
              <section key={groupe.cle} className="c-document-list__groupe">
                <h2 className="c-document-list__famille">{textes.familles[groupe.cle]}</h2>
                <ul role="list" className="c-document-list__documents">
                  {groupe.documents.map((document, rang) => (
                    // Ni le titre ni l'adresse ne sont forcément uniques
                    <li key={rang} className="c-document-list__ligne">
                      <Ligne document={document} langue={langue} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
