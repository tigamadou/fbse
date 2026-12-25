import type { ReactNode } from 'react';
import type { FicheJeu } from '@/api/fiche-jeu';
import type { LienCourt } from '@/api/liens';
import { choisir } from '@/i18n/dictionnaire';
import ficheJeuEn from '@/i18n/dictionnaires/fiche-jeu.en';
import ficheJeuFr from '@/i18n/dictionnaires/fiche-jeu.fr';
import type { Langue } from '@/i18n/langues';
import { Button } from '../Button/Button';
import { formaterTaille } from '../DocumentList/taille';
import { LangNotice } from '../LangNotice/LangNotice';
import { Photo } from '../Photo/Photo';
import { SharePanel } from '../SharePanel/SharePanel';
import './game-header.scss';

type Proprietes = { jeu: FicheJeu; langue: Langue; lien: LienCourt | null };

/**
 * En-tête de la page jeu, pleine largeur : il porte son propre conteneur et le `h1`, ainsi que la seule mention de
 * contenu non traduit de la page (genre, présentation et tournois).
 */
export function GameHeader({ jeu, langue, lien }: Proprietes): ReactNode {
  const t = choisir(langue, { fr: ficheJeuFr, en: ficheJeuEn });
  const { nom, code, actif, pegi, logo, banniere, reglement } = jeu;

  const infos = [
    { cle: 'editeur', texte: jeu.editeur },
    { cle: 'genre', texte: jeu.genre, lang: jeu.langue === langue ? undefined : jeu.langue },
    { cle: 'format', texte: jeu.format },
    { cle: 'plateformes', texte: jeu.plateformes.join(' · ') },
  ].filter(({ texte }) => texte);
  const nonTraduit =
    (Boolean(jeu.genre || jeu.presentation) && jeu.langue !== langue) ||
    [...jeu.a_venir, ...jeu.passes].some((tournoi) => tournoi.langue !== langue);

  return (
    <header className="c-game-header">
      <div className="c-game-header__banniere">
        <div className="c-game-header__image">
          {banniere && <Photo image={banniere} prioritaire sizes="(min-width: 1440px) 1440px, 100vw" />}
        </div>
      </div>
      <div className="l-container c-game-header__contenu">
        <div className="c-game-header__logo" aria-hidden={logo ? undefined : true}>
          {logo ? (
            <Photo image={logo} sizes="(min-width: 768px) 128px, 80px" />
          ) : (
            <span className="c-game-header__code">{code}</span>
          )}
        </div>
        <div className="c-game-header__texte">
          <p className="c-game-header__mentions">
            <span className={actif ? 'c-game-header__officiel' : 'c-game-header__retire'}>
              {actif ? t.titreOfficiel : t.horsTitres}
            </span>{' '}
            {pegi !== null && <span className="c-game-header__pegi">{t.pegi(pegi)}</span>}
          </p>
          <h1 className="c-game-header__titre">{nom}</h1>
          {infos.length > 0 && (
            <ul role="list" className="c-game-header__infos">
              {infos.map(({ cle, texte, lang }) => (
                <li key={cle} lang={lang}>
                  {texte}
                </li>
              ))}
            </ul>
          )}
          {nonTraduit && <LangNotice langue={langue} langueServie="fr" />}
        </div>
        {(reglement || lien) && (
          <div className="c-game-header__actions">
            {reglement && (
              <Button variante="tertiaire" href={reglement.adresse} download hrefLang={reglement.langue_fichier}>
                {/* Un seul élément : le « gap » du bouton n'écarte pas les morceaux du libellé */}
                <span>
                  {t.reglement(reglement.format)}
                  {langue === 'en' && ` · ${t.langueFichier[reglement.langue_fichier]}`}
                  <span className="u-sr-only">{`, ${formaterTaille(reglement.taille, langue)}`}</span>
                </span>
              </Button>
            )}
            {lien && <SharePanel lien={lien} langue={langue} />}
          </div>
        )}
      </div>
    </header>
  );
}
