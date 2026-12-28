import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheCommunaute } from '@/api/communautes';
import { JoinLinks } from './JoinLinks';

type Lien = FicheCommunaute['liens'][number];
const lien = (service: string, nom: string, partiel: Partial<Lien> = {}): Lien => ({
  service,
  nom,
  precision: '',
  controle: '2026-11-03',
  ...partiel,
});
const LIENS = [lien('wa', 'WhatsApp'), lien('dc', 'Discord'), lien('fb', 'Facebook')];

const fiche = (partiel: Partial<FicheCommunaute> = {}): FicheCommunaute => ({
  slug: 'alpha',
  nom: 'Alpha',
  sigle: 'TKC',
  jeux: [],
  ville: null,
  departement: null,
  type: 'joueurs',
  membres: 0,
  lien: { prefixe: 'k', code: 'tkc' },
  image: null,
  presentation: '',
  langue: 'fr',
  creation: null,
  lieu: null,
  liens: LIENS,
  tournois: { nombre: 0, a_venir: [], passes: [] },
  similaires: [],
  ...partiel,
});

type Proprietes = Parameters<typeof JoinLinks>[0];
const rendre = (changements: Partial<Proprietes> = {}) =>
  renderToStaticMarkup(
    <JoinLinks communaute={fiche()} langue="fr" partage={<button>partage</button>} {...changements} />,
  );
const liensDe = (html: string) => html.match(/<a class="c-join-links__lien[^>]*>/g) ?? [];

test('les liens dans l’ordre reçu, par le lien court, sans suivi ; le premier seul en sombre', () => {
  const balises = liensDe(rendre());

  expect(balises.map((a) => /href="([^"]*)"/.exec(a)![1])).toEqual(['/k/tkc/wa', '/k/tkc/dc', '/k/tkc/fb']);
  for (const a of balises) expect(a).toContain('target="_blank" rel="nofollow noopener noreferrer"');
  expect(balises.filter((a) => a.includes('c-join-links__lien--principal'))).toEqual([balises[0]]);
});

test('chaque lien porte une pastille décorative et nomme sa plateforme', () => {
  const html = rendre();

  expect(html).toContain('<span class="c-join-links__pastille" aria-hidden="true">WA</span>');
  expect(html).toContain('<span class="c-join-links__nom">Rejoindre · WhatsApp</span>');
  expect(rendre({ langue: 'en' })).toContain('>Join · Discord</span>');
  expect(rendre({ langue: 'en' })).not.toContain('/en/k/');
});

test('précision vide : aucun élément', () => {
  expect(rendre()).not.toContain('__precision');
});

test('précision : sa langue est dite quand elle diffère de la page', () => {
  const communaute = fiche({ liens: [lien('wa', 'WhatsApp', { precision: 'Validation par un admin' })] });

  expect(rendre({ communaute })).toContain('<span class="c-join-links__precision">Validation par un admin</span>');
  expect(rendre({ communaute, langue: 'en' })).toContain(
    '<span class="c-join-links__precision" lang="fr">Validation par un admin</span>',
  );
});

test.each([
  ['fr', 'Liens vérifiés par la FBSE · dernier contrôle le ', '12 oct. 2026'],
  ['en', 'Links checked by FBSE · last check on ', '12 Oct 2026'],
] as const)('en %s, la date la plus ancienne, une seule fois', (langue, phrase, date) => {
  const controles = ['2026-11-03', '2026-10-12', '2026-12-01'];
  const liens = LIENS.map((un, rang) => ({ ...un, controle: controles[rang]! }));
  const html = rendre({ communaute: fiche({ liens }), langue });

  expect(html).toContain(`${phrase}<time dateTime="2026-10-12">${date}</time>`);
  expect(html.match(/<time/g)).toHaveLength(1);
  expect(html).toContain('<span class="c-join-links__point" aria-hidden="true"></span>');
});

test('partage puis « Signaler un lien », à l’adresse reçue ; l’avertissement vient après', () => {
  const html = rendre({ signaler: '/contact?objet=signalement' });

  expect(html).toMatch(
    /<button>partage<\/button><a href="\/contact\?objet=signalement" class="c-button c-button--tertiaire[^"]*">Signaler un lien<\/a>/,
  );
  expect(html.indexOf('__actions')).toBeLessThan(html.indexOf('Ces groupes sont gérés par la communauté'));
});

test('sans adresse de signalement : aucun lien de signalement', () => {
  expect(rendre()).not.toContain('Signaler un lien');
});

test('ni partage ni signalement : pas de bloc d’actions vide', () => {
  expect(rendre({ partage: null })).not.toContain('__actions');
});

test('sans lien publié : le partage seul', () => {
  const html = rendre({ communaute: fiche({ liens: [] }), signaler: '/contact' });

  expect(html).toBe(
    '<div class="c-join-links"><div class="c-join-links__actions"><button>partage</button></div></div>',
  );
});

test('sans lien publié ni partage : rien', () => {
  expect(rendre({ communaute: fiche({ liens: [] }), partage: null, signaler: '/contact' })).toBe('');
});

test.each([
  ['fr', '(nouvel onglet)'],
  ['en', '(opens in a new tab)'],
] as const)('en %s, chaque lien annonce le nouvel onglet, à la fin et hors de la précision', (langue, mention) => {
  const liens = LIENS.map((un) => ({ ...un, precision: 'Validation par un admin' }));
  const html = rendre({ communaute: fiche({ liens }), langue });
  // Enfant direct du lien, après le texte : ni lu dans le nom affiché, ni dans la langue de la précision
  const fin = `</span></span><span class="u-sr-only"> ${mention}</span></a>`;

  expect(html.split(fin)).toHaveLength(liens.length + 1);
  expect(html.match(/u-sr-only/g)).toHaveLength(liens.length);
});
