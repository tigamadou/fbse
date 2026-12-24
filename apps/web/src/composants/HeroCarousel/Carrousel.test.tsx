// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { installerSubstitutMatchMedia } from '@/defilement/substitut';
import { article, articles } from './fabrique';
import { HeroCarousel } from './HeroCarousel';

type Proprietes = Parameters<typeof HeroCarousel>[0];

const proprietes = (p: Partial<Proprietes> = {}): Proprietes => ({
  articles: articles(5),
  langue: 'fr',
  adresses: { articles: [1, 2, 3, 4, 5].map((n) => `/actualites/article-${n}`), toutes: '/actualites' },
  presentation: {},
  ...p,
});

describe('au rendu serveur', () => {
  const rendre = (p: Partial<Proprietes> = {}) => {
    const racine = document.createElement('div');
    racine.innerHTML = renderToStaticMarkup(<HeroCarousel {...proprietes(p)} />);
    return racine;
  };
  const diapos = (racine: HTMLElement) => [...racine.querySelectorAll('.c-hero-carousel__diapo')];

  test('la section est nommée et chaque article y a son groupe', () => {
    const racine = rendre();
    const section = racine.querySelector('section')!;

    expect(section.getAttribute('aria-label')).toBe('Temps forts de la fédération');
    expect(section.getAttribute('aria-roledescription')).toBe('carrousel');
    expect(diapos(racine).map((d) => d.getAttribute('role'))).toEqual(Array(5).fill('group'));
    expect(diapos(racine).map((d) => d.getAttribute('aria-roledescription'))).toEqual(Array(5).fill('article'));
    expect(diapos(racine).map((d) => d.getAttribute('aria-label'))).toEqual([1, 2, 3, 4, 5].map((n) => `${n} sur 5`));
    expect([...racine.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(
      [1, 2, 3, 4, 5].map((n) => `Titre ${n}`),
    );
  });

  test('seul le premier article est actif ; les autres sont inertes', () => {
    const toutes = diapos(rendre());

    expect(toutes.map((d) => d.classList.contains('is-active'))).toEqual([true, false, false, false, false]);
    expect(toutes.map((d) => d.hasAttribute('inert'))).toEqual([false, true, true, true, true]);
  });

  test('une seule image est dans la page au départ', () => {
    const images = rendre().querySelectorAll('img');

    expect(images).toHaveLength(1);
    expect(images[0]!.getAttribute('src')).toBe('/photo-1.webp');
    expect(images[0]!.getAttribute('loading')).toBe('eager');
    expect(images[0]!.getAttribute('alt')).toBe('');
  });

  test('sans photo, aucune image', () => {
    expect(rendre({ articles: [article(1, { image: null }), article(2)] }).querySelector('img')).toBeNull();
  });

  // Sous 768 px, une taille annoncée plus grande que l'écran : la photo couvre une case plus haute que large
  const TAILLES = '(max-width: 767px) 400px, 100vw';
  const declinee = (n: number) => {
    const image = article(n).image!;
    return article(n, { image: { ...image, declinaisons: [{ largeur: 480, adresse: `/photo-${n}-480.webp` }] } });
  };

  test.each([
    ['des articles', { articles: [declinee(1), declinee(2)] }],
    ['de la présentation', { articles: [] }],
  ])('la photo %s est demandée assez grande pour rester nette en mobile', (_cas, p) => {
    expect(rendre(p).querySelector('img')!.getAttribute('sizes')).toBe(TAILLES);
  });

  test('sans JavaScript, aucun bouton', () => {
    expect(rendre().querySelector('button')).toBeNull();
  });

  test('chaque bouton suit son adresse', () => {
    expect(rendre({ adresses: { articles: [] } }).querySelector('a')).toBeNull();

    const [premiere, seconde] = diapos(rendre({ adresses: { articles: ['/actualites/article-1'] } }));
    expect([...premiere!.querySelectorAll('a')].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Lire l’article', '/actualites/article-1'],
    ]);
    expect(seconde!.querySelector('a')).toBeNull();

    const liens = diapos(rendre())[1]!.querySelectorAll('a');
    expect([...liens].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Lire l’article', '/actualites/article-2'],
      ['Toutes les actualités', '/actualites'],
    ]);
  });

  test('un article non traduit porte lang="fr" sous /en', () => {
    const racine = rendre({ langue: 'en', articles: [article(1)] });

    expect([...racine.querySelectorAll('[lang="fr"]')].map((e) => e.textContent)).toEqual(['Titre 1', 'Chapô 1']);
  });

  test("pas d'attribut lang quand les langues concordent", () => {
    expect(rendre().querySelector('[lang]')).toBeNull();
    expect(rendre({ langue: 'en', articles: [article(1, { langue: 'en' })] }).querySelector('[lang]')).toBeNull();
  });

  test.each([
    ['fr', 'Compétition · sam. 10 oct. 2026'],
    ['en', 'Competition · Sat, 10 Oct 2026'],
  ] as const)('la date et la catégorie sont dans la langue de la page (%s)', (langue, attendu) => {
    expect(rendre({ langue }).querySelector('.c-hero-carousel__surtitre')!.textContent).toBe(attendu);
  });
});

describe('dans le navigateur', () => {
  let media: ReturnType<typeof installerSubstitutMatchMedia>;

  beforeEach(() => {
    vi.useFakeTimers();
    media = installerSubstitutMatchMedia();
  });

  afterEach(() => {
    cleanup();
    media.retirer();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  const monter = (p: Partial<Proprietes> = {}) => render(<HeroCarousel {...proprietes(p)} />).container;
  const attendre = (ms: number) => act(() => vi.advanceTimersByTime(ms));
  const tous = (selecteur: string) => [...document.querySelectorAll(selecteur)];
  const diapos = () => tous('.c-hero-carousel__diapo');
  const active = () => diapos().findIndex((d) => d.classList.contains('is-active')) + 1;
  const images = () => tous('img').map((i) => i.getAttribute('src'));
  const section = () => document.querySelector('section')!;
  const annonce = () => document.querySelector('p[aria-live="polite"]')!;
  const barre = () => document.querySelector('.c-hero-carousel__barre')!;
  const onglets = () => tous('.c-hero-carousel__onglet') as HTMLElement[];
  const cliquer = (nom: string) => fireEvent.click(screen.getByRole('button', { name: nom }));
  const souris = { pointerType: 'mouse' };
  const cacherOnglet = (visibilite: DocumentVisibilityState) => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(visibilite);
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
  };
  type Point = [x: number, y: number];
  const glisser = ([x1, y1]: Point, [x2, y2]: Point, pointerType = 'touch') => {
    fireEvent.pointerDown(section(), { pointerType, clientX: x1, clientY: y1 });
    fireEvent.pointerUp(section(), { pointerType, clientX: x2, clientY: y2 });
  };

  test('une image toutes les 6,5 s, en boucle', () => {
    monter();

    attendre(6499);
    expect(active()).toBe(1);
    attendre(1);
    expect(active()).toBe(2);
    for (const suivante of [3, 4, 5, 1]) {
      attendre(6500);
      expect(active()).toBe(suivante);
    }
  });

  test('les commandes désignent l’article courant', () => {
    monter();

    expect(onglets().map((o) => o.textContent)).toEqual([1, 2, 3, 4, 5].map((n) => `0${n} Compétition`));
    expect(onglets().map((o) => o.getAttribute('aria-current'))).toEqual(['true', null, null, null, null]);
    const compteur = document.querySelector('.c-hero-carousel__compteur')!;
    expect(compteur.textContent).toBe('01 / 05');
    expect(compteur.getAttribute('aria-hidden')).toBe('true');
    attendre(6500);
    expect(onglets().map((o) => o.getAttribute('aria-current'))).toEqual([null, 'true', null, null, null]);
    expect(compteur.textContent).toBe('02 / 05');
  });

  test('avec un seul article, ni commandes ni défilement', () => {
    monter({ articles: articles(1) });

    expect(screen.queryByRole('button')).toBeNull();
    attendre(20000);
    glisser([300, 0], [100, 0]);
    expect(active()).toBe(1);
    expect(images()).toHaveLength(1);
    expect(annonce().textContent).toBe('');
  });

  test('la photo suivante arrive avant d’être montrée, pas à l’ouverture', () => {
    monter();

    expect(images()).toEqual(['/photo-1.webp']);
    attendre(4999);
    expect(images()).toHaveLength(1);
    attendre(1);
    expect(images()).toEqual(['/photo-1.webp', '/photo-2.webp']);
    expect(active()).toBe(1);
    // Les photos vues restent en place
    attendre(6500);
    expect(images()).toEqual(['/photo-1.webp', '/photo-2.webp']);
    attendre(5000);
    expect(images()).toHaveLength(3);
  });

  test('en pause, aucune photo n’est chargée d’avance', () => {
    monter();

    attendre(4000);
    cliquer('Mettre en pause');
    attendre(60000);

    expect(images()).toHaveLength(1);
  });

  test('un bouton d’article y mène et charge sa photo', () => {
    monter();

    fireEvent.click(onglets()[3]!);

    expect(active()).toBe(4);
    expect(images()).toEqual(['/photo-1.webp', '/photo-4.webp']);
  });

  test('cliquer l’article courant ne relance pas le minuteur', () => {
    monter();

    attendre(4000);
    fireEvent.click(onglets()[0]!);
    expect(annonce().textContent).toBe('');
    attendre(2500);

    expect(active()).toBe(2);
  });

  test('les flèches bouclent dans les deux sens', () => {
    monter();

    cliquer('Article précédent');
    expect(active()).toBe(5);
    cliquer('Article suivant');
    expect(active()).toBe(1);
  });

  test('la pause tient jusqu’à la reprise', () => {
    monter();

    cliquer('Mettre en pause');
    fireEvent.pointerLeave(section(), souris);
    fireEvent.blur(section());
    attendre(60000);
    expect(active()).toBe(1);
    cliquer('Reprendre le défilement');
    attendre(6500);
    expect(active()).toBe(2);
  });

  test.each([
    ['le survol', () => fireEvent.pointerEnter(section(), souris), () => fireEvent.pointerLeave(section(), souris)],
    ['le focus', () => act(() => onglets()[0]!.focus()), () => act(() => onglets()[0]!.blur())],
    ['l’onglet caché', () => cacherOnglet('hidden'), () => cacherOnglet('visible')],
  ])('%s suspend le défilement', (_cas, suspendre, reprendre) => {
    monter();

    suspendre();
    attendre(20000);
    expect(active()).toBe(1);
    reprendre();
    attendre(6500);
    expect(active()).toBe(2);
  });

  test('en mouvement réduit, rien ne défile', () => {
    media.changer(true);
    monter();

    attendre(20000);
    expect(active()).toBe(1);
    expect(images()).toHaveLength(1);
    cliquer('Article suivant');
    expect(active()).toBe(2);
  });

  test('seul un changement du visiteur est annoncé', () => {
    monter();

    expect(annonce().className).toBe('u-sr-only');
    attendre(6500);
    expect(annonce().textContent).toBe('');
    cliquer('Article suivant');
    expect(annonce().textContent).toBe('3 sur 5 : Titre 3');
    attendre(6500);
    expect(annonce().textContent).toBe('');
    expect(tous('[aria-live]')).toHaveLength(1);
  });

  test('l’annonce d’un article non traduit marque la langue de son seul titre', () => {
    monter({ langue: 'en' });

    cliquer('Next article');

    expect(annonce().textContent).toBe('2 of 5: Titre 2');
    expect(annonce().querySelector('[lang="fr"]')!.textContent).toBe('Titre 2');
  });

  test('un balayage horizontal change d’image', () => {
    monter();

    glisser([300, 200], [250, 210]);
    expect(active()).toBe(2);
    glisser([100, 200], [220, 190]);
    expect(active()).toBe(1);
  });

  test.each([
    ['court', [300, 200], [251, 200], 'touch'],
    ['vertical', [300, 200], [240, 300], 'touch'],
    ['à la souris', [300, 200], [100, 200], 'mouse'],
  ] as [string, Point, Point, string][])('un geste %s ne fait rien', (_cas, depart, arrivee, pointeur) => {
    monter();

    glisser(depart, arrivee, pointeur);

    expect(active()).toBe(1);
  });

  test('un geste annulé, ou relâché sans avoir été commencé, ne fait rien', () => {
    monter();

    fireEvent.pointerDown(section(), { pointerType: 'touch', clientX: 300, clientY: 0 });
    fireEvent.pointerCancel(section(), { pointerType: 'touch' });
    fireEvent.pointerUp(section(), { pointerType: 'touch', clientX: 100, clientY: 0 });

    expect(active()).toBe(1);
  });

  test('après un changement, une seule diapositive n’est pas inerte, et la précédente reste dessous', () => {
    monter();

    expect(section().classList.contains('has-changed')).toBe(false);
    expect(tous('.is-leaving')).toEqual([]);
    cliquer('Article suivant');

    expect(section().classList.contains('has-changed')).toBe(true);
    expect(diapos().map((d) => d.hasAttribute('inert'))).toEqual([true, false, true, true, true]);
    expect(diapos().map((d) => d.classList.contains('is-leaving'))).toEqual([true, false, false, false, false]);
  });

  test('la barre suit le minuteur : arrêtée à la suspension, reprise à zéro', () => {
    monter();
    const initiale = barre();
    expect(initiale.getAttribute('aria-hidden')).toBe('true');
    expect(initiale.className).toBe('c-hero-carousel__barre');

    fireEvent.pointerEnter(section(), souris);
    expect(barre()).toBe(initiale);
    expect(barre().classList.contains('is-paused')).toBe(true);
    fireEvent.pointerLeave(section(), souris);

    expect(barre()).not.toBe(initiale);
    expect(barre().className).toBe('c-hero-carousel__barre');
    expect(onglets()[0]!.contains(barre())).toBe(true);
  });

  test('sans défilement possible, la barre est pleine', () => {
    media.changer(true);
    monter();

    expect(barre().className).toBe('c-hero-carousel__barre is-full');
  });
});
