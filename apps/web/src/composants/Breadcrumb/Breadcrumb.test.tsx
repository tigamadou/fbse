import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Breadcrumb } from './Breadcrumb';

const rendre = (etapes: Parameters<typeof Breadcrumb>[0]['etapes']) =>
  renderToStaticMarkup(<Breadcrumb libelle="Fil d’Ariane" etapes={etapes} />);

test('nomme la navigation et liste les étapes, séparateurs hors du texte lu', () => {
  const html = rendre([{ libelle: 'Accueil', href: '/' }, { libelle: 'Jeux' }]);

  expect(html).toContain('<nav class="c-breadcrumb" aria-label="Fil d’Ariane"><ol role="list"');
  expect(html).toContain('href="/">Accueil</a>');
  expect(html.match(/aria-hidden="true">\/<\/span>/g)).toHaveLength(1);
});

test('la page courante n’est pas un lien, même avec un href', () => {
  const html = rendre([
    { libelle: 'Accueil', href: '/' },
    { libelle: 'Jeux', href: '/jeux' },
  ]);

  expect(html).not.toContain('href="/jeux"');
  expect(html).toContain('aria-current="page">Jeux</span>');
});

test('une étape sans href reste du texte', () => {
  const html = rendre([{ libelle: 'Base' }, { libelle: 'Jeux' }]);

  expect(html).not.toContain('<a');
  expect(html).toContain('<span class="c-breadcrumb__texte">Base</span>');
});

test('sans étape, ne rend rien', () => {
  expect(rendre([])).toBe('');
});
