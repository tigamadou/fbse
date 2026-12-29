import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test } from 'vitest';
import type { FicheTournoi } from '@/api/fiche-tournoi';
import { PAGES } from '@/config/navigation';
import { demarrer, type FausseApi, fiche, liens, titres } from './essai';
import PageTournoi, { generateMetadata } from './page';

let api: FausseApi;

beforeEach(async () => {
  api = await demarrer();
});

afterEach(() => api.arreter());

const proprietes = (langue = 'fr', slug = 'coupe-fictive') => ({ params: Promise.resolve({ langue, slug }) });
const rendre = async (langue = 'fr') =>
  renderToStaticMarkup(await PageTournoi(proprietes(langue))).replaceAll('&amp;', '&');
const servir = (autres: Partial<FicheTournoi>) => {
  api.fiche = { statut: 200, corps: fiche(autres) };
};
const SCRIPT = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const evenements = (html: string) => [...html.matchAll(SCRIPT)].map(([, json]) => JSON.parse(json!));

const TOUS = ['Présentation', 'Déroulé', 'Règlement', 'Informations pratiques', 'Partager le tournoi', 'Organisateur'];

test('demande la fiche puis son lien court, dans la langue de la page', async () => {
  await rendre('en');

  expect(api.demandes).toEqual(['/api/v1/tournois/coupe-fictive?langue=en', '/api/v1/liens/t/cpf?langue=en']);
});

test.each([
  ['fr', 'Accueil', '/', 'Compétitions', 'Tournois'],
  ['en', 'Home', '/en', 'Competitions', 'Tournaments'],
])('le fil et un seul titre de page en %s', async (langue, accueil, racine, competitions, annuaire) => {
  const html = await rendre(langue);

  expect(html).toContain('<main class="p-tournoi">');
  expect(html).toContain(`<a class="c-breadcrumb__lien" href="${racine}">${accueil}</a>`);
  expect(html).toContain(`<span class="c-breadcrumb__texte">${competitions}</span>`);
  // Registre fermé : « Tournois » sans lien
  expect(html).toContain(`<span class="c-breadcrumb__texte">${annuaire}</span>`);
  expect(html).toContain('<span class="c-breadcrumb__texte" aria-current="page">Coupe fictive</span>');
  expect(html.match(/<h1[^>]*>/g)).toHaveLength(1);
  // L'en-tête porte son propre conteneur : hors de tout autre
  expect(html).toMatch(/<\/nav><\/div><header class="c-tournament-header">/);
});

test.each([
  ['fr', '/tournois'],
  ['en', '/en/tournois'],
])('registre des tournois ouvert : le fil lie l’annuaire (%s)', async (langue, adresse) => {
  PAGES.tournois.disponible = true;

  expect(await rendre(langue)).toContain(`<a class="c-breadcrumb__lien" href="${adresse}">`);
});

test.each([
  ['fr', 'Sections du tournoi', '/tournois/coupe-fictive/participants'],
  ['en', 'Tournament sections', '/en/tournois/coupe-fictive/participants'],
])('avec des inscrits, les onglets (%s)', async (langue, nom, adresse) => {
  const html = await rendre(langue);

  expect(html).toContain(`<nav class="c-tabs" aria-label="${nom}">`);
  expect(liens(html)).toContain(adresse);
});

test('sans inscrit : aucune barre d’onglets', async () => {
  servir({ inscrits: 0 });

  const html = await rendre();

  expect(html).not.toContain('c-tabs');
  expect(liens(html).filter((href) => href.includes('/participants'))).toEqual([]);
});

const BLOCS: [nom: string, autres: Partial<FicheTournoi>, titre: string, classe: string][] = [
  ['présentation', { presentation: '' }, 'Présentation', 'p-tournoi__presentation'],
  ['déroulé', { deroule: [] }, 'Déroulé', 'c-tournament-steps'],
  ['règlement', { reglement: { points: [], document: null } }, 'Règlement', 'c-tournament-rules'],
  ['organisateur', { organisateur: { slug: '', nom: '' } }, 'Organisateur', 'p-tournoi__organisateur'],
  ['partage', { lien: { prefixe: 't', code: '' } }, 'Partager le tournoi', 'c-share-card'],
];

test('tous les blocs, dans l’ordre du mobile', async () => {
  const html = await rendre();

  expect(titres(html)).toEqual(TOUS);
  expect(html).not.toContain('p-tournoi__blocs--une');
});

test.each(BLOCS)('le bloc « %s » vide seul disparaît avec son titre', async (_nom, autres, titre, classe) => {
  servir(autres);

  const html = await rendre();

  expect(titres(html)).toEqual(TOUS.filter((t) => t !== titre));
  expect(html).not.toContain(classe);
  expect(html).not.toMatch(/<(section|div|ul)[^>]*><\/\1>/);
});

test('un règlement fait d’un seul document garde son titre', async () => {
  const document = { format: 'PDF' as const, taille: 1000, langue_fichier: 'fr' as const, adresse: '/r.pdf' };
  servir({ reglement: { points: [], document } });

  expect(titres(await rendre())).toContain('Règlement');
});

test('ni lien ni organisateur : une seule colonne, les informations pratiques restent', async () => {
  servir(Object.assign({}, ...BLOCS.map(([, autres]) => autres)));

  const html = await rendre();

  expect(titres(html)).toEqual(['Informations pratiques']);
  expect(html).toContain('p-tournoi__blocs--une');
  expect(html).not.toContain('p-tournoi__cote');
  expect(html).not.toContain('Partager');
});

test.each(['a-venir', 'en-cours', 'termine', 'annule'] as const)('agenda selon le statut : %s', async (statut) => {
  servir({ statut });

  const agenda = liens(await rendre('en')).filter((href) => href.includes('agenda.ics'));

  expect(agenda).toEqual(
    statut === 'a-venir' || statut === 'en-cours' ? ['/api/v1/tournois/coupe-fictive/agenda.ics?langue=en'] : [],
  );
});

test('annulé : « Annulé », la phrase une seule fois, page indexable', async () => {
  servir({ statut: 'annule', annulation: 'Salle indisponible.' });

  const html = await rendre();

  expect(html).toContain('Annulé');
  expect(html.split('Salle indisponible.')).toHaveLength(2);
  expect(html).not.toContain('noindex');
  expect((await generateMetadata(proprietes())).robots).toBeUndefined();
  expect(evenements(html)[0].eventStatus).toBe('https://schema.org/EventCancelled');
});

test.each(['fr', 'en'])('jamais d’inscription proposée (%s)', async (langue) => {
  servir({ statut: 'a-venir', ouverture: '2027-01-01', cloture: '2027-01-09T22:59:00Z' });

  const html = await rendre(langue);

  expect(html).not.toMatch(/S[’']inscrire|Inscriptions ouvertes|Register now|Registration open|Sign up/);
});

test.each([
  ['fr', '/lieux/salle', '/communautes/communaute', '/contact', 'Contacter l’organisateur'],
  ['en', '/en/lieux/salle', '/en/communautes/communaute', '/en/contact', 'Contact the organiser'],
])('lieu, communauté et contact liés (%s)', async (langue, lieu, communaute, contact, libelle) => {
  const html = await rendre(langue);

  expect(liens(html)).toEqual(expect.arrayContaining([lieu, communaute, contact]));
  expect(html).toContain(libelle);
  // Le canal « e-mail » du partage n'a pas de destinataire ; aucune adresse de contact n'est écrite
  expect(html).not.toMatch(/mailto:[^?]/);
});

test('fiches non publiées (adresse vide) : le texte sans lien', async () => {
  servir({ organisateur: { slug: '', nom: 'Communauté fictive' }, lieu_accueil: null });

  const html = await rendre();

  expect(html).toContain('Communauté fictive');
  expect(liens(html).filter((href) => /\/(lieux|communautes)/.test(href))).toEqual([]);
});

test('registres fermés : aucun lien vers ces pages ni vers le contact', async () => {
  PAGES.lieux.disponible = false;
  PAGES.communautes.disponible = false;
  PAGES.contact.disponible = false;

  const html = await rendre();

  expect(titres(html)).toContain('Organisateur');
  expect(liens(html).filter((href) => /\/(lieux|communautes|contact|calendrier)/.test(href))).toEqual([]);
});

test('organisé par la FBSE : son nom dans le bloc', async () => {
  servir({ organisateur: null });

  const html = await rendre();

  expect(html).toMatch(/p-tournoi__organisateur[\s\S]*<p class="p-tournoi__nom">FBSE<\/p>/);
});

test.each([404, 500])('lien court en échec (%i) : la page complète, sans « Partager »', async (statut) => {
  api.lien = statut;

  const html = await rendre();

  expect(titres(html)).toEqual(TOUS.filter((t) => t !== 'Partager le tournoi'));
  expect(html).not.toContain('c-share');
});

test('avec le lien court : « Partager » dans l’en-tête et le QR dans la colonne', async () => {
  const html = await rendre();

  expect(html).toMatch(/c-tournament-header__actions">[\s\S]*c-share-panel[\s\S]*<\/header>/);
  expect(html).toContain('c-share-card');
});

test('un seul script ld+json, aux adresses absolues', async () => {
  const [evenement, ...autres] = evenements(await rendre('en'));

  expect(autres).toEqual([]);
  expect(evenement).toMatchObject({
    name: 'Coupe fictive',
    url: 'https://fbse.bj/en/tournois/coupe-fictive',
    image: ['https://images.test/coupe.jpg'],
    organizer: { name: 'Communauté fictive', url: 'https://fbse.bj/en/communautes/communaute' },
  });
});

test('une image relative est rendue absolue ; la FBSE a l’adresse du site', async () => {
  servir({ organisateur: null, image: { ...fiche().image!, partage: '/media/coupe.jpg' } });

  expect(evenements(await rendre())[0]).toMatchObject({
    image: ['https://fbse.bj/media/coupe.jpg'],
    organizer: { name: 'FBSE', url: 'https://fbse.bj' },
  });
});

test('un nom « </script><b> » ne ferme pas la balise du JSON-LD', async () => {
  servir({ nom: '</script><b>' });

  const html = await rendre();

  expect(html.split('</script>')).toHaveLength(2);
  expect(evenements(html)[0].name).toBe('</script><b>');
});

test('page anglaise, textes français : mention et lang="fr"', async () => {
  const html = await rendre('en');

  expect(html.split('class="c-lang-notice"')).toHaveLength(2);
  expect(html.indexOf('c-lang-notice')).toBeGreaterThan(html.indexOf('</header>'));
  expect(html).toContain('<p class="p-tournoi__texte" lang="fr">Présentation fictive.</p>');
  expect(html).toContain('<ol class="c-tournament-steps" role="list" lang="fr">');
  expect(html).toContain('<ol class="c-tournament-rules__points" role="list" lang="fr">');
});

test.each(['fr', 'en'] as const)(
  'textes servis dans la langue de la page : ni mention ni lang (%s)',
  async (langue) => {
    servir({ langue });

    const html = await rendre(langue);

    expect(html).not.toContain('c-lang-notice');
    expect(html).toContain('<p class="p-tournoi__texte">Présentation fictive.</p>');
  },
);

test('tournoi absent : 404, sans demander le lien', async () => {
  api.fiche.statut = 404;

  await expect(rendre()).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  await expect(generateMetadata(proprietes())).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
  expect(api.demandes.filter((chemin) => chemin.includes('liens'))).toEqual([]);
});

test('une langue inconnue donne 404', async () => {
  await expect(rendre('de')).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404');
});

test.each([
  ['fr', '/tournois/coupe-fictive', 'Tournoi', 'Page du tournoi indisponible'],
  ['en', '/en/tournois/coupe-fictive', 'Tournament', 'Tournament page unavailable'],
])('panne en %s : un titre, « Réessayer », rien à indexer', async (langue, adresse, titre, panne) => {
  api.fiche.statut = 500;

  const html = await rendre(langue);

  expect(html).toContain('<meta name="robots" content="noindex"/>');
  expect([...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/g)].map(([, t]) => t)).toEqual([titre]);
  expect(html).toContain('c-error-state');
  expect(html).toContain(panne);
  expect(html).toContain(`href="${adresse}"`);
  expect(html).not.toContain('ld+json');
  expect(await generateMetadata(proprietes(langue))).toEqual({ title: panne });
});

test.each([
  ['fr', 'Coupe fictive — Tournois', '/tournois/coupe-fictive'],
  ['en', 'Coupe fictive — Tournaments', '/en/tournois/coupe-fictive'],
])('métadonnées en %s', async (langue, titre, adresse) => {
  const meta = await generateMetadata(proprietes(langue));

  expect(meta.title).toBe(titre);
  expect(meta.description).toBe('Présentation fictive.');
  expect(meta.alternates?.canonical).toBe(`https://fbse.bj${adresse}`);
  expect(meta.robots).toBeUndefined();
  expect(meta.openGraph?.images).toEqual([
    { url: 'https://images.test/coupe.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'Coupe fictive' },
  ]);
  expect(meta.openGraph?.locale).toBe('fr_FR');
});

test.each([
  ['fr', 'Le tournoi Coupe fictive de la Fédération Béninoise des Sports Électroniques.'],
  ['en', 'The Coupe fictive tournament of the Benin Esports Federation.'],
])('sans présentation ni image (%s)', async (langue, description) => {
  servir({ presentation: '', image: null });

  const meta = await generateMetadata(proprietes(langue));

  expect(meta.description).toBe(description);
  expect(meta.openGraph?.images).toEqual([expect.objectContaining({ url: 'https://fbse.bj/partage/defaut.jpg' })]);
});

test('sans image, l’événement structuré n’en porte pas', async () => {
  servir({ image: null });

  expect(evenements(await rendre())[0]).not.toHaveProperty('image');
});
