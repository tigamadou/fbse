import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { Bureau } from '@/api/bureau';
import { MemberCard } from './MemberCard';

type Membre = Bureau['membres'][number];

const IMAGE = {
  adresse: '/a.webp',
  largeur: 1200,
  hauteur: 1500,
  partage: '/a.jpg',
  declinaisons: [{ largeur: 480, adresse: '/a-480.webp' }],
};
const membre = (autres: Partial<Membre> = {}): Membre => ({
  nom: 'Prénom Nom',
  fonction: 'Président',
  presentation: 'Chargé des ligues.',
  langue: 'fr',
  image: null,
  ...autres,
});

test('montre fonction, nom en h3 et présentation', () => {
  const html = renderToStaticMarkup(<MemberCard membre={membre()} langue="fr" />);

  expect(html).toMatch(/^<article class="c-member-card"><div class="c-member-card__media"/);
  expect(html).toMatch(
    /<p class="c-member-card__fonction">Président<\/p><h3 class="c-member-card__nom">Prénom Nom<\/h3><p class="c-member-card__presentation">Chargé des ligues\.<\/p>/,
  );
});

test('niveau 2 rend un h2', () => {
  const html = renderToStaticMarkup(<MemberCard membre={membre()} langue="fr" niveau={2} />);

  expect(html).toContain('<h2 class="c-member-card__nom">Prénom Nom</h2>');
  expect(html).not.toContain('<h3');
});

test('avec photo, image décorative', () => {
  const html = renderToStaticMarkup(<MemberCard membre={membre({ image: IMAGE })} langue="fr" />);

  expect(html).toContain('<div class="c-member-card__media"><img class="c-photo"');
  expect(html).toContain('alt=""');
  expect(html).toContain('sizes="(min-width: 768px) 120px, 64px"');
});

test('sans photo, fond neutre masqué et aucune img', () => {
  const html = renderToStaticMarkup(<MemberCard membre={membre()} langue="fr" />);

  expect(html).toContain('<div class="c-member-card__media" aria-hidden="true"></div>');
  expect(html).not.toContain('<img');
});

test('un texte non traduit porte lang="fr" sous /en, pas le nom', () => {
  const html = renderToStaticMarkup(<MemberCard membre={membre()} langue="en" />);

  expect(html).toContain('<p class="c-member-card__fonction" lang="fr">');
  expect(html).toContain('<p class="c-member-card__presentation" lang="fr">');
  expect(html).toContain('<h3 class="c-member-card__nom">');
  expect(html.match(/lang="fr"/g)).toHaveLength(2);
});

test('aucun lang quand la langue est celle de la page', () => {
  const html = renderToStaticMarkup(<MemberCard membre={membre({ langue: 'en' })} langue="en" />);

  expect(html).not.toContain('lang=');
});

test('présentation vide : pas de paragraphe', () => {
  const html = renderToStaticMarkup(<MemberCard membre={membre({ presentation: '' })} langue="fr" />);

  expect(html).not.toContain('c-member-card__presentation');
});

test('fonction vide : pas de paragraphe', () => {
  const html = renderToStaticMarkup(<MemberCard membre={membre({ fonction: '' })} langue="fr" />);

  expect(html).not.toContain('c-member-card__fonction');
});
