'use client';

import Link from 'next/link';
import {
  type FocusEvent,
  type KeyboardEvent,
  memo,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { Bracket, MatchServi } from '@/api/bracket';
import { nomTour, phraseMatch, titreTour } from '@/api/bracket-tours';
import type { Traduction } from '@/i18n/dictionnaire';
import type fr from '@/i18n/dictionnaires/bracket.fr';
import type { Langue } from '@/i18n/langues';
import { BracketMatch } from '../BracketMatch/BracketMatch';
import { disposer, type Noeud, NOEUD } from './disposition';
import { MiniCarte } from './MiniCarte';
import { type Touche, voisin } from './voisin';
import { ajuster, deplacer, limites, montrer, type Point, type Taille, type Vue, zoomer } from './vue';
import './canevas.scss';

export type TextesCanevas = Traduction<typeof fr>['canevas'];

type Proprietes = {
  bracket: Bracket;
  langue: Langue;
  textes: TextesCanevas;
  selection: number | null;
  onChoisir: (numero: number) => void;
  /** Adresse déjà localisée du mode affichage. */
  lienAffichage: string;
};

const PAS_ZOOM = 1.25;
/** En deçà, un pointeur qui bouge reste un clic. */
const SEUIL = 4;
const FLECHES = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
const ZOOMS = ['+', '=', '-', '0'];

const sansAbonnement = () => () => {};

const Carte = memo(function Carte(p: {
  match: MatchServi;
  x: number;
  y: number;
  langue: Langue;
  tabulable: boolean;
  choisie: boolean;
}) {
  const { match, x, y, langue, tabulable, choisie } = p;
  return (
    <div
      className={choisie ? 'c-bracket-canvas__noeud is-choisi' : 'c-bracket-canvas__noeud'}
      style={{ left: x, top: y }}
    >
      <div className="c-bracket-canvas__carte" aria-hidden="true">
        <BracketMatch match={match} langue={langue} dense />
      </div>
      {/* Un bye n'est ni bouton ni étape au clavier */}
      {match.etat !== 'exempte' && (
        <button
          type="button"
          className="c-bracket-canvas__bouton"
          data-numero={match.numero}
          tabIndex={tabulable ? 0 : -1}
          aria-label={phraseMatch(match, langue)}
          aria-current={choisie || undefined}
        />
      )}
    </div>
  );
});

const numeroDe = (cible: EventTarget) => {
  const bouton = (cible as Element).closest<HTMLElement>('[data-numero]');
  return bouton ? Number(bouton.dataset.numero) : null;
};

/** Le tableau à déplacer et zoomer. */
export function Canevas({ bracket, langue, textes, selection, onChoisir, lienAffichage }: Proprietes): ReactNode {
  const racine = useRef<HTMLDivElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const aide = useId();
  const [hauteur, setHauteur] = useState<number>(NOEUD.hauteur);
  const disposition = useMemo(() => disposer(bracket.matchs, hauteur), [bracket.matchs, hauteur]);
  const [courant, setCourant] = useState<number | null>(null);
  const [{ vue, anime }, setEtat] = useState<{ vue: Vue; anime: boolean }>({ vue: { x: 0, y: 0, z: 1 }, anime: false });
  const vueCourante = useRef(vue);
  const [dimensions, setDimensions] = useState<Taille>({ largeur: 0, hauteur: 0 });
  const [plein, setPlein] = useState(false);
  const pleinPossible = useSyncExternalStore(
    sansAbonnement,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  const pointeurs = useRef(new Map<number, Point>());
  const glisse = useRef(false);

  const jouables = bracket.matchs.filter((m) => m.etat !== 'exempte');
  const depart =
    jouables.find((m) => m.etat === 'en-direct') ?? jouables.find((m) => m.etat === 'a-venir') ?? jouables.at(-1);
  const tabulable = jouables.some((m) => m.numero === courant) ? courant : (depart?.numero ?? null);

  const taille = (): Taille => {
    const { clientWidth, clientHeight } = cadre.current!;
    return { largeur: clientWidth, hauteur: clientHeight };
  };

  /** Rend faux si la vue n'a pas bougé. */
  const changer = (calcul: (avant: Vue) => Vue, avecTransition: boolean) => {
    const suivante = calcul(vueCourante.current);
    if (suivante === vueCourante.current) return false;
    vueCourante.current = suivante;
    setEtat({ vue: suivante, anime: avecTransition });
    return true;
  };

  const centre = (): Point => ({ x: taille().largeur / 2, y: taille().hauteur / 2 });
  const zoomerDe = (facteur: number, point: Point, avecTransition: boolean) =>
    changer((avant) => zoomer(avant, facteur, point, limites(disposition, taille())), avecTransition);
  const toutAjuster = () => changer(() => ajuster(disposition, taille()), true);

  const voir = (numero: number, avecTransition = true) => {
    const noeud = disposition.noeuds.find((n) => n.numero === numero);
    if (!noeud) return;
    changer((avant) => {
      const vers = montrer(avant, { x: noeud.x, y: noeud.y, largeur: NOEUD.largeur, hauteur }, taille());
      const mini = racine.current?.querySelector<HTMLElement>('.c-bracket-canvas__mini');
      if (!mini?.offsetWidth) return vers;
      // La mini-carte ne recouvre pas le match montré
      const gauche = noeud.x * vers.z + vers.x;
      const bas = (noeud.y + hauteur) * vers.z + vers.y;
      const depassement = bas - (mini.offsetTop - SEUIL);
      return gauche < mini.offsetLeft + mini.offsetWidth && depassement > 0
        ? { ...vers, y: vers.y - depassement }
        : vers;
    }, avecTransition);
  };

  /**
   * Le match que le lecteur regarde dans cette disposition : celui qui a le focus, sinon le choisi, s'ils sont dans le
   * cadre ; sinon le départ tant que la vue n'a pas bougé, puis le plus proche du centre.
   */
  const regarde = (noeuds: Noeud[], haut: number, immobile: boolean): Noeud | undefined => {
    const { x, y, z } = vueCourante.current;
    const { largeur, hauteur: place } = taille();
    const aLEcran = (n: Noeud) =>
      (n.x + NOEUD.largeur) * z + x > 0 && n.x * z + x < largeur && (n.y + haut) * z + y > 0 && n.y * z + y < place;
    const ecart = (n: Noeud) =>
      Math.hypot((n.x + NOEUD.largeur / 2) * z + x - largeur / 2, (n.y + haut / 2) * z + y - place / 2);
    const actif = cadre.current!.contains(document.activeElement) ? numeroDe(document.activeElement!) : null;
    const suivi = [actif, selection]
      .map((numero) => noeuds.find((n) => n.numero === numero))
      .find((n) => n && aLEcran(n));
    if (suivi) return suivi;
    if (immobile) return noeuds.find((n) => n.numero === depart?.numero);
    // Un match du cadre, même dans un coin, avant un match dehors
    const dehors = (n: Noeud) => (aLEcran(n) ? 0 : 1);
    return noeuds.toSorted((a, b) => dehors(a) - dehors(b) || ecart(a) - ecart(b))[0];
  };

  // Le panneau rétrécit le cadre : le match choisi reste à l’écran
  useLayoutEffect(() => {
    if (selection !== null) voir(selection);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- au choix seulement : ensuite la vue est au lecteur
  }, [selection]);

  // Le pas des rangées suit la carte la plus haute. Quand il change, le match regardé garde sa place dans le cadre ; tant
  // que le lecteur n'a rien déplacé, le match de départ reste de plus à l'écran
  const ouverture = useRef<Vue | null>(null);
  const posee = useRef<{ noeuds: Noeud[]; hauteur: number } | null>(null);
  useLayoutEffect(() => {
    const avant = posee.current;
    posee.current = { noeuds: disposition.noeuds, hauteur };
    const immobile = !avant || ouverture.current === vueCourante.current;

    const ancien = avant && regarde(avant.noeuds, avant.hauteur, immobile);
    const nouveau = ancien && disposition.noeuds.find((n) => n.numero === ancien.numero);
    // Sans transition : la carte ne doit pas paraître bouger
    if (nouveau) changer((v) => (nouveau.y === ancien.y ? v : { ...v, y: v.y + (ancien.y - nouveau.y) * v.z }), false);

    if (!immobile) return;
    if (depart) voir(depart.numero, !avant);
    ouverture.current = vueCourante.current;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- à la mesure des cartes seulement
  }, [hauteur]);

  // Un texte agrandi par le lecteur agrandit les cartes : les rangées s'écartent d'autant
  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    const mesurer = () => {
      const cartes = racine.current!.querySelectorAll<HTMLElement>('.c-bracket-canvas__carte');
      setHauteur(Math.max(NOEUD.hauteur, ...Array.from(cartes, (carte) => carte.offsetHeight)));
      setDimensions(taille());
    };
    const observateur = new ResizeObserver(mesurer);
    racine.current!.querySelectorAll('.c-bracket-canvas__carte').forEach((carte) => observateur.observe(carte));
    observateur.observe(cadre.current!);
    return () => observateur.disconnect();
  }, [bracket.matchs.length]);

  const molette = useRef<(evenement: WheelEvent) => void>(() => {});
  useEffect(() => {
    molette.current = (evenement) => {
      const boite = cadre.current!.getBoundingClientRect();
      // Certains navigateurs comptent en lignes
      const delta = evenement.deltaY * (evenement.deltaMode === 1 ? 16 : 1);
      const point = { x: evenement.clientX - boite.left, y: evenement.clientY - boite.top };
      // En butée, la page défile
      if (zoomerDe(Math.exp(-delta * 0.0015), point, false)) evenement.preventDefault();
    };
  });
  useEffect(() => {
    const element = cadre.current!;
    const ecouter = (evenement: WheelEvent) => molette.current(evenement);
    element.addEventListener('wheel', ecouter, { passive: false });
    return () => element.removeEventListener('wheel', ecouter);
  }, []);

  useEffect(() => {
    const suivre = () => setPlein(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', suivre);
    return () => document.removeEventListener('fullscreenchange', suivre);
  }, []);

  const basculerPlein = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else (racine.current!.closest('.c-bracket-canvas') ?? racine.current!).requestFullscreen();
  };

  const auClavier = (evenement: KeyboardEvent) => {
    const { key, ctrlKey, metaKey, altKey, shiftKey } = evenement;
    const numero = numeroDe(evenement.target);
    // « + » et « 0 » demandent la majuscule sur certains claviers
    if (ctrlKey || metaKey || altKey || (shiftKey && !ZOOMS.includes(key))) return;

    if (FLECHES.includes(key) && numero !== null) {
      evenement.preventDefault();
      const vers = voisin(disposition.noeuds, numero, key as Touche);
      cadre.current!.querySelector<HTMLElement>(`[data-numero="${vers}"]`)!.focus({ preventScroll: true });
    } else if (ZOOMS.includes(key)) {
      evenement.preventDefault();
      if (key === '0') toutAjuster();
      else zoomerDe(key === '-' ? 1 / PAS_ZOOM : PAS_ZOOM, centre(), true);
    }
  };

  const auFocus = (evenement: FocusEvent) => {
    const numero = numeroDe(evenement.target);
    if (numero === null) return;
    setCourant(numero);
    // Sous le doigt ou la souris, la vue ne bouge pas
    if (pointeurs.current.size > 0) return;
    cadre.current!.scrollIntoView?.({ block: 'nearest' });
    voir(numero);
  };

  const auClic = (evenement: MouseEvent) => {
    const numero = numeroDe(evenement.target);
    // « detail » nul : le clavier, qu'un glissement précédent ne doit pas retenir
    if (numero === null || (glisse.current && evenement.detail !== 0)) return;
    setCourant(numero);
    onChoisir(numero);
  };

  const position = (evenement: PointerEvent): Point => {
    const boite = cadre.current!.getBoundingClientRect();
    return { x: evenement.clientX - boite.left, y: evenement.clientY - boite.top };
  };
  const capturer = () => pointeurs.current.forEach((_, id) => cadre.current!.setPointerCapture?.(id));

  const appuyer = (evenement: PointerEvent) => {
    if (evenement.button !== 0) return;
    if (pointeurs.current.size === 0) glisse.current = false;
    pointeurs.current.set(evenement.pointerId, position(evenement));
    if (pointeurs.current.size > 1) {
      glisse.current = true;
      capturer();
    }
  };

  const bouger = (evenement: PointerEvent) => {
    const avant = pointeurs.current.get(evenement.pointerId);
    if (!avant) return;
    const apres = position(evenement);
    const autre = [...pointeurs.current].find(([id]) => id !== evenement.pointerId)?.[1];

    if (!glisse.current) {
      if (Math.hypot(apres.x - avant.x, apres.y - avant.y) < SEUIL) return;
      glisse.current = true;
      capturer();
    }
    pointeurs.current.set(evenement.pointerId, apres);

    if (!autre) {
      changer((v) => deplacer(v, apres.x - avant.x, apres.y - avant.y, disposition, taille()), false);
      return;
    }
    // Pincement : l'écartement zoome, le milieu déplace
    const ecart = (p: Point) => Math.hypot(p.x - autre.x, p.y - autre.y);
    const milieu = { x: (apres.x + autre.x) / 2, y: (apres.y + autre.y) / 2 };
    zoomerDe(ecart(apres) / (ecart(avant) || 1), milieu, false);
    changer((v) => deplacer(v, (apres.x - avant.x) / 2, (apres.y - avant.y) / 2, disposition, taille()), false);
  };

  const lacher = (evenement: PointerEvent) => {
    pointeurs.current.delete(evenement.pointerId);
  };

  const groupes = Map.groupBy(bracket.matchs, (m) => `${m.tableau}-${m.tour}`);
  const places = new Map(disposition.noeuds.map((n) => [n.numero, n]));
  const double = bracket.matchs.some((m) => m.tableau === 'perdants');
  const titre = ({ match: numero, genre }: (typeof disposition.titres)[number]) => {
    const match = bracket.matchs.find((m) => m.numero === numero)!;
    if (genre === 'tour') return titreTour(match, langue);
    if (!double) return null;
    return match.tableau === 'perdants' ? textes.perdants : textes.gagnants;
  };

  return (
    <div className="c-bracket-canvas__scene" ref={racine}>
      <div className="c-bracket-canvas__barre" role="group" aria-label={textes.outils}>
        <div className="c-bracket-canvas__zoom">
          <button
            type="button"
            className="c-bracket-canvas__outil"
            aria-label={textes.zoomArriere}
            onClick={() => zoomerDe(1 / PAS_ZOOM, centre(), true)}
          >
            −
          </button>
          <output className="c-bracket-canvas__pourcent">{textes.pourcent(Math.round(vue.z * 100))}</output>
          <button
            type="button"
            className="c-bracket-canvas__outil"
            aria-label={textes.zoomAvant}
            onClick={() => zoomerDe(PAS_ZOOM, centre(), true)}
          >
            +
          </button>
        </div>
        <button type="button" className="c-bracket-canvas__outil" onClick={toutAjuster}>
          {textes.ajuster}
        </button>
        {pleinPossible && (
          <button type="button" className="c-bracket-canvas__outil" onClick={basculerPlein}>
            {plein ? textes.quitterPleinEcran : textes.pleinEcran}
          </button>
        )}
        <Link className="c-bracket-canvas__outil" href={lienAffichage} prefetch={false}>
          {textes.affichage}
        </Link>
      </div>

      <div className="c-bracket-canvas__zone">
        <div
          ref={cadre}
          className="c-bracket-canvas__cadre"
          role="group"
          aria-label={textes.tableau}
          aria-describedby={aide}
          onKeyDown={auClavier}
          onFocus={auFocus}
          onClick={auClic}
          onPointerDown={appuyer}
          onPointerMove={bouger}
          onPointerUp={lacher}
          onPointerCancel={lacher}
          onPointerLeave={(evenement) => {
            if (!glisse.current) lacher(evenement);
          }}
          onScroll={(evenement) => {
            // Le focus natif ferait défiler le cadre : la vue seule le déplace
            evenement.currentTarget.scrollLeft = 0;
            evenement.currentTarget.scrollTop = 0;
          }}
        >
          <div
            className={anime ? 'c-bracket-canvas__couche is-anime' : 'c-bracket-canvas__couche'}
            style={{
              width: disposition.largeur,
              height: disposition.hauteur,
              transform: `translate(${vue.x}px, ${vue.y}px) scale(${vue.z})`,
              ['--c-zoom' as string]: vue.z,
            }}
          >
            <svg
              className="c-bracket-canvas__traits"
              width={disposition.largeur}
              height={disposition.hauteur}
              aria-hidden="true"
              focusable="false"
            >
              <path d={disposition.traits} />
            </svg>
            {disposition.titres.map((t) => (
              <span
                key={`${t.genre}-${t.match}`}
                className={`c-bracket-canvas__titre c-bracket-canvas__titre--${t.genre}`}
                style={{ left: t.x, top: t.y }}
                aria-hidden="true"
              >
                {titre(t)}
              </span>
            ))}
            {[...groupes].map(([cle, matchs]) => (
              <div
                key={cle}
                role={matchs.some((m) => m.etat !== 'exempte') ? 'group' : undefined}
                aria-label={matchs.some((m) => m.etat !== 'exempte') ? nomTour(matchs[0]!, langue) : undefined}
              >
                {matchs.map((match) => {
                  const { x, y } = places.get(match.numero)!;
                  return (
                    <Carte
                      key={match.numero}
                      match={match}
                      x={x}
                      y={y}
                      langue={langue}
                      tabulable={match.numero === tabulable}
                      choisie={match.numero === selection}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <MiniCarte
          disposition={disposition}
          matchs={bracket.matchs}
          selection={selection}
          vue={vue}
          cadre={dimensions}
          onCentrer={({ x, y }) =>
            changer((v) => {
              const { largeur, hauteur: haut } = taille();
              const centree = { x: largeur / 2 - x * v.z, y: haut / 2 - y * v.z, z: v.z };
              return deplacer(centree, 0, 0, disposition, taille());
            }, false)
          }
        />
      </div>
      <p className="c-bracket-canvas__aide" id={aide}>
        {textes.aide}
        <span className="u-sr-only">. {textes.clavier}</span>
      </p>
    </div>
  );
}
