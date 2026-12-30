// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import { CAS_ENTETE, epreuve, tournoi } from '@/app/[langue]/(demo)/demo/composants/c-tournament-header/donnees';
import type { Langue } from '@/i18n/langues';
import { TournamentHeader } from './TournamentHeader';

type Options = Partial<Parameters<typeof TournamentHeader>[0]>;

const rendre = (fiche: FicheTournoi, langue: Langue = 'fr', options: Options = {}) =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(<TournamentHeader tournoi={fiche} langue={langue} partage={null} {...options} />),
    'text/html',
  ).body;
/** Les faits, libellé → valeur, dans l'ordre. */
const faits = (page: HTMLElement) =>
  Object.fromEntries(
    [...page.querySelectorAll('dl > div')].map((div) => [
      div.querySelector('dt')!.textContent,
      div.querySelector('dd')!.textContent,
    ]),
  );
const fait = (page: HTMLElement, libelle: string) =>
  [...page.querySelectorAll('dt')].find((dt) => dt.textContent === libelle)?.nextElementSibling as HTMLElement;
const liens = (page: HTMLElement) =>
  [...page.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.textContent]);
const jauges = (page: HTMLElement) =>
  [...page.querySelectorAll<HTMLElement>('.c-tournament-header__jauge')].map((jauge) => [
    jauge.getAttribute('aria-hidden'),
    jauge.style.getPropertyValue('--c-tournament-header-part'),
  ]);

test('un tournoi complet : un seul h1, les faits dans l’ordre', () => {
  const page = rendre(tournoi());

  expect(page.querySelectorAll('h1')).toHaveLength(1);
  expect(page.querySelector('h1')!.textContent).toBe('Coupe de la Lagune — Étape 3');
  expect(page.querySelectorAll('h2, h3')).toHaveLength(0);
  expect(faits(page)).toEqual({
    Jeu: 'Tekken 8 · 1v1',
    Date: 'sam. 10 oct. 2026 · 10\u00a0h\u00a000',
    Lieu: 'Cyber Lagune, Cotonou',
    Organisateur: 'Club fictif de la Lagune',
    Inscrits: '112 / 128',
  });
  expect(jauges(page)).toEqual([['true', '87.5%']]);
  expect(page.querySelector('.c-status')!.textContent).toBe('À venir');
  expect(page.querySelector('.c-label')!.textContent).toBe('Officiel FBSE');
});

test('l’image est décorative et prioritaire ; sans image, un aplat caché', () => {
  const image = rendre(tournoi()).querySelector('.c-tournament-header__bandeau img')!;

  expect([image.getAttribute('alt'), image.getAttribute('loading')]).toEqual(['', 'eager']);

  const aplat = rendre(tournoi({ image: null })).querySelector('.c-tournament-header__bandeau')!;
  expect([aplat.getAttribute('aria-hidden'), aplat.children.length]).toEqual(['true', 0]);
});

test('en anglais, l’heure reste celle du Bénin et le dit', () => {
  const page = rendre(tournoi(), 'en');

  expect(fait(page, 'Date').textContent).toBe('Sat, 10 Oct 2026 · 10\u00a0h\u00a000 Benin time');
  expect(page.textContent).not.toContain('10:00');
  expect(rendre(tournoi()).textContent).not.toContain('Bénin');
});

test('sans heure : ni heure ni mention du Bénin', () => {
  expect(fait(rendre(tournoi({ heure: null }), 'en'), 'Date').textContent).toBe('Sat, 10 Oct 2026');
});

test('un jour : un « time » ; plusieurs : deux, l’heure après le premier', () => {
  const temps = (fiche: FicheTournoi) =>
    [...fait(rendre(fiche), 'Date').querySelectorAll('time')].map((t) => t.getAttribute('datetime'));

  expect(temps(tournoi())).toEqual(['2026-10-10']);
  expect(temps(tournoi({ fin: '2026-10-31' }))).toEqual(['2026-10-10', '2026-10-31']);
  expect(fait(rendre(tournoi({ fin: '2026-10-31' })), 'Date').textContent).toBe(
    'sam. 10 oct. 2026 · 10\u00a0h\u00a000 – sam. 31 oct. 2026',
  );
});

test('annulé : la phrase s’il y en a une, ignorée à tout autre statut', () => {
  const phrase = (partiel: Partial<FicheTournoi>) =>
    rendre(tournoi(partiel)).querySelector('.c-tournament-header__annulation')?.textContent;

  expect(phrase({ statut: 'annule', annulation: 'Salle indisponible.' })).toBe('Salle indisponible.');
  expect(phrase({ statut: 'annule', annulation: '' })).toBeUndefined();
  expect(phrase({ statut: 'a-venir', annulation: 'Salle indisponible.' })).toBeUndefined();
});

test.each([
  ['a-venir', 1],
  ['en-cours', 1],
  ['termine', 0],
  ['annule', 0],
] as const)('l’agenda à « %s »', (statut, attendu) => {
  const page = rendre(tournoi({ statut }), 'fr', { agenda: '/agenda.ics' });

  expect(liens(page).filter(([href]) => href === '/agenda.ics')).toEqual(
    attendu ? [['/agenda.ics', 'Ajouter à mon agenda']] : [],
  );
});

test('sans adresse d’agenda ni bouton de partage : ni lien, ni bouton, ni zone d’actions', () => {
  const page = rendre(tournoi());

  expect(page.querySelectorAll('a, button')).toHaveLength(0);
  expect(page.querySelector('.c-tournament-header__actions')).toBeNull();
});

test('le bouton de partage vient de la page, avant l’agenda', () => {
  const page = rendre(tournoi(), 'fr', { partage: <button type="button">Partager</button>, agenda: '/a.ics' });

  expect([...page.querySelector('.c-tournament-header__actions')!.children].map((e) => e.textContent)).toEqual([
    'Partager',
    'Ajouter à mon agenda',
  ]);
});

test('jamais d’inscription proposée', () => {
  for (const langue of ['fr', 'en'] as const)
    for (const fiche of Object.values(CAS_ENTETE))
      expect(rendre(fiche, langue).textContent).not.toMatch(/Inscriptions ouvertes|Registration open|S’inscrire/);
});

test('un jeu sans limite de places : le nombre d’inscrits, sans jauge', () => {
  const page = rendre(tournoi({ jeux: [epreuve({ places: null })] }));

  expect(fait(page, 'Inscrits').textContent).toBe('112\u00a0inscrits');
  expect(jauges(page)).toEqual([]);
});

test('une jauge ne dépasse pas 100 %', () => {
  expect(jauges(rendre(tournoi({ jeux: [epreuve({ places: 2, inscrits: 3 })] })))).toEqual([['true', '100%']]);
});

test('trois jeux : une ligne par jeu, et le total seul', () => {
  const page = rendre(CAS_ENTETE.multi);

  expect([...fait(page, 'Jeux').querySelectorAll('li')].map((li) => li.textContent)).toEqual([
    'Tekken 8 · 1v196 / 128',
    'Mobile Legends · Teams de 512 / 16',
    'EA FC · 1v134\u00a0inscrits',
  ]);
  expect(jauges(page).map(([, part]) => part)).toEqual(['75%', '75%']);
  expect(fait(page, 'Inscrits').textContent).toBe('142');
});

test('sans aucun jeu : pas de ligne de jeu, le total seul', () => {
  expect(faits(rendre(tournoi({ jeux: [] })))).not.toHaveProperty('Jeu');
  expect(fait(rendre(tournoi({ jeux: [] })), 'Inscrits').textContent).toBe('112');
});

test('organisé par la FBSE : son nom, sans lien', () => {
  const page = rendre(tournoi({ organisateur: null }), 'fr', { adresseOrganisateur: '/communautes/x' });

  expect(fait(page, 'Organisateur').textContent).toBe('FBSE');
  expect(liens(page)).toEqual([]);
});

test('une communauté non publiée : ni ligne, ni « FBSE » à sa place', () => {
  const page = rendre(tournoi({ organisateur: { slug: '', nom: '' } }), 'fr', { adresseOrganisateur: '/communautes' });

  expect(faits(page)).not.toHaveProperty('Organisateur');
  expect([...page.querySelectorAll('dd')].map((dd) => dd.textContent)).not.toContain('FBSE');
  expect(liens(page)).toEqual([]);
});

test('la communauté et le lieu sont des liens avec une adresse seulement', () => {
  const avec = rendre(tournoi(), 'fr', { adresseLieu: '/lieux/l', adresseOrganisateur: '/communautes/c' });

  expect(liens(avec)).toEqual([
    ['/lieux/l', 'Cyber Lagune, Cotonou'],
    ['/communautes/c', 'Club fictif de la Lagune'],
  ]);
  expect(liens(rendre(tournoi()))).toEqual([]);
  // Sans lieu de l'annuaire, l'adresse fournie ne sert pas
  expect(liens(rendre(tournoi({ lieu_accueil: null }), 'fr', { adresseLieu: '/lieux/l' }))).toEqual([]);
});

test('en ligne : « En ligne » pour lieu ; sans lieu écrit, pas de ligne', () => {
  expect(fait(rendre(CAS_ENTETE.sobre), 'Lieu').textContent).toBe('En ligne');
  expect(faits(rendre(tournoi({ lieu: '' })))).not.toHaveProperty('Lieu');
});

test.each([
  ['officiel', 'Officiel FBSE', 'FBSE official'],
  ['homologue', 'Homologué FBSE', 'FBSE-approved'],
  ['communautaire', 'Communautaire', 'Community'],
] as const)('le label « %s »', (label, fr, en) => {
  for (const [langue, texte] of [
    ['fr', fr],
    ['en', en],
  ] as const) {
    const rendu = rendre(tournoi({ label }), langue).querySelector('.c-label')!;

    expect([rendu.textContent, rendu.className]).toEqual([texte, `c-label c-label--${label}`]);
  }
});

test('la catégorie, sauf « open »', () => {
  const categorie = (c: FicheTournoi['categorie']) =>
    rendre(tournoi({ categorie: c })).querySelector('.c-tournament-header__categorie')?.textContent;

  expect(['open', 'feminin', 'jeunes', 'veterans'].map((c) => categorie(c as FicheTournoi['categorie']))).toEqual([
    undefined,
    'Féminin',
    'Jeunes',
    'Vétérans',
  ]);
});

test('l’ouverture, tant que le tournoi est à venir', () => {
  const ouverture = (partiel: Partial<FicheTournoi>) =>
    rendre(tournoi(partiel)).querySelector('.c-tournament-header__ouverture')?.textContent;

  expect(ouverture({})).toBe('Ouverture le 20 septembre');
  expect(ouverture({ ouverture: null })).toBeUndefined();
  expect(ouverture({ statut: 'en-cours' })).toBeUndefined();
});

test('les textes servis en français le disent en page anglaise, et eux seuls', () => {
  const fiche = tournoi({ statut: 'annule', annulation: 'Salle indisponible.' });
  const options = { adresseLieu: '/en/l', adresseOrganisateur: '/en/c' };

  expect([...rendre(fiche, 'en', options).querySelectorAll('[lang="fr"]')].map((e) => e.textContent)).toEqual([
    'Coupe de la Lagune — Étape 3',
    'Salle indisponible.',
    'Cyber Lagune, Cotonou',
    'Club fictif de la Lagune',
  ]);
  expect(rendre(fiche, 'fr', options).querySelector('[lang]')).toBeNull();
  expect(rendre(tournoi({ langue: 'en' }), 'en').querySelector('[lang]')).toBeNull();
});
