import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { DirectoryFilters } from './DirectoryFilters';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn() }),
}));

type Proprietes = Parameters<typeof DirectoryFilters>[0];

const proprietes: Proprietes = {
  langue: 'fr',
  chemin: '/demo',
  parametres: { q: 'sena', jeu: 'a', vue: 'cartes', lettre: 'S', page: '3' },
  recherche: { valeur: 'sena', libelle: 'Pseudo' },
  filtres: [
    {
      parametre: 'jeu',
      libelle: 'Jeu',
      tous: 'Tous les jeux',
      valeur: 'a',
      choix: [
        { valeur: 'a', libelle: 'Jeu A' },
        { valeur: 'b', libelle: 'Jeu B' },
      ],
    },
    {
      parametre: 'ville',
      libelle: 'Ville',
      tous: 'Toutes les villes',
      valeur: 'inconnue',
      choix: [{ valeur: 'Cotonou', libelle: 'Cotonou' }],
    },
  ],
  tris: [
    { valeur: 'nom:asc', libelle: 'Nom, A à Z' },
    { valeur: 'nom:desc', libelle: 'Nom, Z à A' },
  ],
};

const rendre = (changements: Partial<Proprietes> = {}) => {
  const html = renderToStaticMarkup(<DirectoryFilters {...proprietes} {...changements} />);
  const page = html.replaceAll('&amp;', '&');
  const formulaires = [...page.matchAll(/<form[^>]*>.*?<\/form>/g)].map(([f]) => f);
  return { html: page, recherche: formulaires[0]!, listes: formulaires[1] };
};

const caches = (formulaire: string) =>
  [...formulaire.matchAll(/<input type="hidden" name="([^"]*)" value="([^"]*)"\/>/g)].map(([, n, v]) => `${n}=${v}`);

const triMarque = (html: string) => /<a [^>]*aria-current="true"[^>]*>([^<]*)<\/a>/.exec(html)?.[1];

test('la recherche garde les autres paramètres, sans « q » ni « page »', () => {
  const { recherche } = rendre();

  expect(recherche).toContain('action="/demo"');
  expect(recherche).toContain('value="sena"');
  expect(caches(recherche)).toEqual(['jeu=a', 'vue=cartes', 'lettre=S']);
});

test('le formulaire des listes garde ce qu’il ne filtre pas, sans « page »', () => {
  const { listes } = rendre();

  expect(listes).toContain('class="c-directory-filters__formulaire"');
  expect(listes).toContain('method="get"');
  expect(listes).toContain('action="/demo"');
  expect(caches(listes!)).toEqual(['q=sena', 'vue=cartes', 'lettre=S']);
});

test('un paramètre répété a un champ par valeur', () => {
  const { listes } = rendre({ parametres: { x: ['1', '2'] } });

  expect(caches(listes!)).toEqual(['x=1', 'x=2']);
});

test('une liste nommée par filtre, « tous » en tête, avec la valeur appliquée', () => {
  const { listes } = rendre();

  expect(listes).toMatch(/<label class="u-sr-only" for="([^"]+)">Jeu<\/label><select id="\1"[^>]*name="jeu"/);
  expect(listes).toContain(
    '<option value="">Tous les jeux</option><option value="a" selected="">Jeu A</option><option value="b">Jeu B</option>',
  );
  // Valeur inconnue : rien n'est marqué, « tous » s'affiche
  expect(listes).toContain('<option value="">Toutes les villes</option><option value="Cotonou">Cotonou</option>');
});

test('le serveur rend « Appliquer » : il envoie les listes tant que le JavaScript n’est pas là', () => {
  const { listes } = rendre();

  expect(listes).not.toContain('<noscript>');
  expect(listes).toMatch(/<button type="submit" class="[^"]*c-directory-filters__appliquer">Appliquer<\/button>/);
  expect(listes).not.toContain('data-monte');
});

test('les listes sont dans un volet ouvert et fermé par des boutons', () => {
  const { html } = rendre();
  const volet = /<div id="([^"]+)" popover="auto" class="c-directory-filters__volet">/.exec(html)![1];

  expect(html).toContain(`popoverTarget="${volet}"`);
  expect(html).toMatch(/c-directory-filters__bouton"[^>]*>Filtres<\/button>/);
  expect(html).toMatch(/popoverTargetAction="hide"[^>]*>Fermer<\/button>/);
});

test('sans filtre, ni bouton ni volet de filtres', () => {
  const { html, listes } = rendre({ filtres: [] });

  expect(listes).toBeUndefined();
  expect(html).not.toContain('c-directory-filters__volet');
  expect(html).not.toContain('>Filtres<');
});

test('sans tri, ni bouton ni volet de tri', () => {
  const { html } = rendre({ tris: undefined });

  expect(html).not.toContain('c-directory-filters__tri');
  expect(html).not.toContain('Trier');
});

test.each([
  ['sans paramètre', {}, 'Nom, A à Z'],
  ['demandé', { tri: 'nom', sens: 'desc' }, 'Nom, Z à A'],
  ['inconnu', { tri: 'inconnu' }, 'Nom, A à Z'],
  ['non proposé', { tri: 'autre', sens: 'desc' }, 'Nom, A à Z'],
])('marque le tri courant : %s', (_cas, parametres, libelle) => {
  const { html } = rendre({ parametres });

  expect(triMarque(html)).toBe(libelle);
  expect(html).toMatch(new RegExp(`c-directory-filters__bouton-tri"[^>]*>Trier\u00a0: ${libelle}<`));
});

test('un tri hors des choix proposés retombe sur le premier', () => {
  const { html } = rendre({
    parametres: { tri: 'anciennete', sens: 'desc' },
    tris: [
      { valeur: 'nom:asc', libelle: 'Nom, A à Z' },
      { valeur: 'anciennete:asc', libelle: 'Les plus anciennes' },
    ],
  });

  expect(triMarque(html)).toBe('Nom, A à Z');
});

test('un lien de tri garde les autres paramètres et retire la page', () => {
  const { html } = rendre();

  expect(html).toContain('href="/demo?q=sena&jeu=a&vue=cartes&lettre=S&tri=nom&sens=desc"');
});

test('sous /en, les adresses sont préfixées et les textes anglais', () => {
  const { html, recherche, listes } = rendre({ langue: 'en' });

  expect(recherche).toContain('action="/en/demo"');
  expect(listes).toContain('action="/en/demo"');
  expect(html).toContain('>Filters<');
  expect(html).toContain('>Apply<');
  expect(html).toContain('>Sort by<');
  expect(html).toContain('href="/en/demo?q=sena');
});

test('le titre « Trier par » nomme la liste des liens', () => {
  const { html } = rendre();
  const titre = /<p id="([^"]+)" class="c-directory-filters__titre-tri">Trier par<\/p>/.exec(html)?.[1];

  expect(titre).toBeTruthy();
  expect(html).toContain(`<ul role="list" class="c-directory-filters__choix" aria-labelledby="${titre}">`);
});

test('la recherche, les listes et les tris gardent toutes les valeurs d’un paramètre', () => {
  const { html, recherche, listes } = rendre({
    parametres: { jeu: ['a', 'b'], lieu: 'x', page: '2', q: 'z' },
    filtres: [proprietes.filtres[1]!],
  });

  expect(caches(recherche)).toEqual(['jeu=a', 'jeu=b', 'lieu=x']);
  expect(caches(listes!)).toEqual(['jeu=a', 'jeu=b', 'lieu=x', 'q=z']);
  expect(html).toContain('href="/demo?jeu=a&jeu=b&lieu=x&q=z&tri=nom&sens=desc"');
});

const EMPLACEMENT =
  /<div class="c-directory-filters__puces c-directory-filters__puces--(\w+)"><span>puces<\/span><\/div>/g;

test('les puces ont deux emplacements : avant « Filtres », et après le volet des listes, avant le tri', () => {
  const { html } = rendre({ puces: <span>puces</span> });

  expect([...html.matchAll(EMPLACEMENT)].map(([, format]) => format)).toEqual(['etroit', 'large']);
  expect(html).toMatch(/--etroit"><span>puces<\/span><\/div><button[^>]*c-directory-filters__bouton"/);
  expect(html).toMatch(
    /<\/form><\/div><div class="[^"]*--large"><span>puces<\/span><\/div><button[^>]*c-directory-filters__bouton-tri/,
  );
});

test('sans filtres, les deux emplacements restent avant le bouton de tri', () => {
  const { html } = rendre({ puces: <span>puces</span>, filtres: [] });

  expect(html).toMatch(/--etroit">.*--large"><span>puces<\/span><\/div><button[^>]*c-directory-filters__bouton-tri/);
});

test('sans puces, aucun emplacement', () => {
  expect(rendre().html).not.toContain('c-directory-filters__puces');
});

test('la bascule de vue vient après le volet de tri, dans son propre emplacement', () => {
  const { html } = rendre({ vues: <span>vues</span> });

  expect(html).toMatch(
    /c-directory-filters__lien".*<\/ul><\/div><div class="c-directory-filters__vues"><span>vues<\/span><\/div>/,
  );
  expect(rendre().html).not.toContain('c-directory-filters__vues');
});
