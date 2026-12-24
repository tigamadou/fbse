import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Accueil } from '@/api/contenus';
import { formaterNombre } from '@/i18n/formats';
import { CommunityCard } from './CommunityCard';

const rendre = renderToStaticMarkup;
const communaute: Accueil['communautes'][number] = {
  slug: 'tekken-cotonou',
  nom: 'Tekken Cotonou',
  sigle: 'TKC',
  jeu: 'Tekken 8',
  ville: 'Cotonou',
  membres: 312,
  plateformes: ['WhatsApp', 'Discord'],
  image: {
    adresse: '/a.webp',
    largeur: 1200,
    hauteur: 675,
    partage: '/a.jpg',
    declinaisons: [{ largeur: 480, adresse: '/a-480.webp' }],
  },
};

test('avec href, un seul lien sur le nom ; sans href, aucun', () => {
  const avec = rendre(<CommunityCard communaute={communaute} langue="fr" href="/communautes/tekken-cotonou" />);

  expect(avec.match(/<a /g)).toHaveLength(1);
  expect(avec).toContain(
    '<h3 class="c-community-card__titre"><a class="c-community-card__lien" href="/communautes/tekken-cotonou">Tekken Cotonou</a></h3>',
  );

  const sans = rendre(<CommunityCard communaute={communaute} langue="fr" />);
  expect(sans).not.toContain('<a ');
  expect(sans).toContain('<h3 class="c-community-card__titre">Tekken Cotonou</h3>');
});

test('écrit le jeu et la ville', () => {
  expect(rendre(<CommunityCard communaute={communaute} langue="fr" />)).toContain('>Tekken 8 · Cotonou</p>');
});

test.each([
  ['fr', 1, 'membre'],
  ['fr', 312, 'membres'],
  ['fr', 0, 'membre'],
  ['fr', 4812, 'membres'],
  ['en', 1, 'member'],
  ['en', 0, 'members'],
  ['en', 312, 'members'],
] as const)('accorde membre selon la langue (%s, %i)', (langue, membres, mot) => {
  const html = rendre(<CommunityCard communaute={{ ...communaute, membres }} langue={langue} />);

  expect(html).toContain(`<b>${formaterNombre(membres, langue)}</b> ${mot}</p>`);
});

test('nomme la liste des plateformes dans la langue', () => {
  const html = rendre(<CommunityCard communaute={communaute} langue="fr" />);

  expect(html).toContain('aria-label="Plateformes"><li>WhatsApp</li><li>Discord</li></ul>');
  expect(rendre(<CommunityCard communaute={communaute} langue="en" />)).toContain('aria-label="Platforms"');
});

test('sans plateforme, ni liste ni libellé', () => {
  const html = rendre(<CommunityCard communaute={{ ...communaute, plateformes: [] }} langue="fr" />);

  expect(html).not.toContain('<ul');
  expect(html).not.toContain('Plateformes');
});

test('la pastille du sigle est décorative', () => {
  expect(rendre(<CommunityCard communaute={communaute} langue="fr" />)).toContain(
    '<span class="c-community-card__sigle" aria-hidden="true">TKC</span>',
  );
});

test('la couverture est décorative et différée ; sans image, aucune balise img', () => {
  const avec = rendre(<CommunityCard communaute={communaute} langue="fr" />);
  // De 768 à 1023 px, les cartes de l’accueil font jusqu’à près de la moitié de l’écran
  expect(avec).toContain('sizes="(min-width: 1024px) 25vw, (min-width: 768px) 46vw, 260px"');
  expect(avec).toContain('alt=""');
  expect(avec).toContain('loading="lazy"');

  expect(rendre(<CommunityCard communaute={{ ...communaute, image: null }} langue="fr" />)).not.toContain('<img');
});
