import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheJeu } from '@/api/fiche-jeu';
import { formaterNombre } from '@/i18n/formats';
import type { Langue } from '@/i18n/langues';
import { CommunityList } from './CommunityList';

const communaute = (nom: string, membres: number) => ({ slug: nom.toLowerCase(), nom, membres });

const rendre = (communautes: FicheJeu['communautes'], langue: Langue = 'fr', adresses: (string | undefined)[] = []) =>
  renderToStaticMarkup(<CommunityList communautes={communautes} langue={langue} adresses={adresses} />);

test('une liste vide ne rend rien', () => {
  expect(rendre([])).toBe('');
});

test('garde l’ordre reçu, sans titre', () => {
  const html = rendre([communaute('Petite', 3), communaute('Grande', 540)]);

  expect(html).toMatch(/Petite.*Grande/);
  expect(html).not.toMatch(/<h[1-6]/);
});

test.each([
  ['fr', 1, 'membre'],
  ['fr', 312, 'membres'],
  ['fr', 1200, 'membres'],
  ['en', 1, 'member'],
  ['en', 1200, 'members'],
] as const)('le nombre de membres (%s, %d)', (langue, membres, mot) => {
  expect(rendre([communaute('Club', membres)], langue)).toContain(
    `<span class="c-community-list__membres">${formaterNombre(membres, langue)} ${mot}</span>`,
  );
});

test('une adresse : un lien qui la porte ; sans adresse : aucun', () => {
  const html = rendre([communaute('Une', 1), communaute('Deux', 2)], 'en', [undefined, '/en/communautes/deux']);

  expect(html.match(/<a /g)).toHaveLength(1);
  expect(html).toContain('<a class="c-community-list__ligne" href="/en/communautes/deux">');
  expect(html).toContain('<div class="c-community-list__ligne">');
});

// Spec 3c, § 6 : zéro membre déclaré n'est pas affiché
test.each(['fr', 'en'] as const)('à zéro membre (%s) : la ligne porte le nom seul, liée ou non', (langue) => {
  for (const adresses of [[], ['/communautes/club']]) {
    const html = rendre([communaute('Club', 0)], langue, adresses);

    expect(html).not.toContain('c-community-list__membres');
    expect(html).toContain('<span class="c-community-list__nom">Club</span></');
  }
});
