import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { LienCourt } from '@/api/liens';
import { canaux } from '@/composants/SharePanel/canaux';
import { Partage } from './Partage';

const LIEN: LienCourt = {
  prefixe: 'a',
  code: 'sel-tk',
  adresse_courte: 'https://fbse.bj/a/sel-tk',
  page: '/actualites/x',
  titre: 'La sélection & son programme',
  surtitre: '',
  langue: 'fr',
};

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const rendre = (langue: 'fr' | 'en') => renderToStaticMarkup(<Partage lien={LIEN} langue={langue} />);
const liens = (html: string) => [...html.matchAll(/<a class="p-article__canal" [^>]*>/g)].map(([a]) => a);
const attribut = (balise: string, nom: string) => new RegExp(` ${nom}="([^"]*)"`).exec(balise)?.[1];

test('cinq canaux dans l’ordre vers le lien court, et un seul dialogue', () => {
  const html = rendre('fr');
  const attendus = canaux('https://fbse.bj/a/sel-tk', LIEN.titre);

  expect(liens(html).map((a) => attribut(a, 'href')!.replaceAll('&amp;', '&'))).toEqual(attendus.map((c) => c.href));
  expect(html.match(/<li class="p-article__canal-item p-article__canal-item--[a-z]+"/g)).toEqual(
    attendus.map((c) => `<li class="p-article__canal-item p-article__canal-item--${c.cle}"`),
  );
  expect(html.match(/<dialog/g)).toHaveLength(1);
  expect(html.match(/class="c-qr"/g)).toHaveLength(1);
  expect(html.match(/c-share-panel__declencheur--compact/g)).toHaveLength(1);
});

test('chaque canal s’ouvre dans un nouvel onglet, sauf l’e-mail', () => {
  const balises = liens(rendre('fr'));

  for (const balise of balises.slice(0, 4)) {
    expect(attribut(balise, 'target')).toBe('_blank');
    expect(attribut(balise, 'rel')).toBe('noopener noreferrer');
  }
  expect(attribut(balises[4]!, 'target')).toBeUndefined();
});

test.each([
  ['fr', 'Partager sur WhatsApp', 'Partager l&#x27;article', 'Partager'],
  ['en', 'Share on WhatsApp', 'Share the article', 'Share'],
] as const)('textes en %s : WhatsApp dit ce qu’il fait, les autres nomment le réseau', (langue, wa, region, titre) => {
  const html = rendre(langue);
  const noms = [...html.matchAll(/<span class="p-article__canal-nom">([^<]*)<\/span>/g)].map(([, nom]) => nom);

  expect(noms).toEqual([wa, 'Facebook', 'X', 'Telegram', 'Email']);
  expect(html).toContain(`<aside class="p-article__partage" aria-label="${region}">`);
  expect(html).toContain(`<p class="p-article__partage-titre" aria-hidden="true">${titre}</p>`);
  expect(html).toContain('<span class="p-article__canal-sigle" aria-hidden="true">WA</span>');
});
