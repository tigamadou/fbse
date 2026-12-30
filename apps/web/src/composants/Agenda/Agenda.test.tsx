import { gzipSync } from 'node:zlib';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { type Calendrier, tournoisDuJour } from '@/api/calendrier';
import type { Langue } from '@/i18n/langues';
import { DECEMBRE, mois, parJour, tournoi } from '../../app/[langue]/(demo)/demo/composants/c-calendar/donnees';
import { Calendar } from '../Calendar/Calendar';
import { CalendarDay } from '../CalendarDay/CalendarDay';
import { Agenda } from './Agenda';

type Options = { langue?: Langue; depuis?: string; adresse?: (slug: string) => string | undefined };
const rendre = (calendrier: Calendrier, { langue = 'fr', depuis, adresse }: Options = {}) =>
  renderToStaticMarkup(
    <Agenda
      langue={langue}
      calendrier={calendrier}
      depuis={depuis ?? `${calendrier.mois}-01`}
      adresse={adresse ?? ((slug) => `/t/${slug}`)}
    />,
  );
const compte = (html: string, motif: RegExp) => html.match(motif)?.length ?? 0;
const texte = (html: string) => html.replace(/<[^>]+>/g, '');
const intitules = (html: string) => [...html.matchAll(/<h2 [^>]*>(.*?)<\/h2>/g)].map(([, h]) => texte(h ?? ''));
const le = (debut: string, fin = debut, slug = debut) => tournoi({ slug, debut, fin });

describe('les jours montrés', () => {
  const calendrier = mois('2026-10', parJour([le('2026-09-29'), le('2026-10-03'), le('2026-10-10'), le('2026-11-01')]));

  test('du mois affiché, avec au moins un tournoi', () => {
    expect(intitules(rendre(calendrier))).toEqual([
      'Samedi 3 octobre 1\u00a0tournoi',
      'Samedi 10 octobre 1\u00a0tournoi',
    ]);
  });

  test('à partir de « depuis », compris', () => {
    expect(intitules(rendre(calendrier, { depuis: '2026-10-10' }))).toEqual(['Samedi 10 octobre 1\u00a0tournoi']);
    expect(rendre(calendrier, { depuis: '2026-10-11' })).toBe('');
  });

  test('chaque intitulé dit son nombre', () => {
    const deux = mois('2026-10', parJour([le('2026-10-10', '2026-10-10', 'a'), le('2026-10-10', '2026-10-10', 'b')]));

    expect(intitules(rendre(deux))).toEqual(['Samedi 10 octobre 2\u00a0tournois']);
  });

  test('trois semaines : répété chaque jour avec sa période ; commencé avant, il figure dès le 1er', () => {
    const html = rendre(mois('2026-10', parJour([le('2026-09-28', '2026-10-18')])));

    expect(intitules(html)).toHaveLength(18);
    expect(intitules(html)[0]).toBe('Jeudi 1er octobre 1\u00a0tournoi');
    expect(compte(html, /28 sept\. – 18 oct\./g)).toBe(18);
  });

  test('en décembre, les jours de janvier sont absents', () => {
    const titres = intitules(rendre(DECEMBRE));

    expect(titres.at(-1)).toContain('31 décembre');
    expect(titres.join()).not.toContain('janvier');
  });

  test('aucun jour : rien', () => {
    expect(rendre(mois('2026-10'))).toBe('');
  });
});

describe('une ligne', () => {
  const un = (partiel = {}) => mois('2026-10', parJour([tournoi(partiel)]));

  test('code, nom, lieu et statut, dans un seul lien', () => {
    const html = rendre(un());

    expect(html).toContain('<a class="c-agenda__ligne" href="/t/open">');
    expect(html).toContain('<span class="c-agenda__code" aria-hidden="true">JC</span>');
    expect(html).toContain('<span class="u-sr-only">Jeu de combat</span>');
    expect(html).toContain('<span class="c-agenda__nom">Open fictif</span>');
    expect(html).toContain('<span class="c-agenda__lieu">Salle fictive, Cotonou</span>');
    expect(html).toContain('c-status--a-venir');
    expect(html).not.toContain('__periode');
    expect(compte(html, /<a /g)).toBe(1);
  });

  test('sans lieu ni jeu : aucun élément vide', () => {
    const html = rendre(un({ lieu: '', jeux: [] }));

    expect(html).not.toContain('__lieu');
    expect(html).not.toContain('__code');
    expect(html).not.toContain('u-sr-only');
  });

  test('sans adresse : aucun lien', () => {
    const html = rendre(un(), { adresse: () => undefined });

    expect(html).toContain('<span class="c-agenda__ligne">');
    expect(html).not.toContain('<a ');
  });

  test('nom et lieu restés en français portent leur langue', () => {
    const html = rendre(un(), { langue: 'en' });

    expect(html).toContain('<span class="c-agenda__nom" lang="fr">');
    expect(html).toContain('<span class="c-agenda__lieu" lang="fr">');
    expect(rendre(un())).not.toContain('lang=');
  });
});

test('un mois chargé pèse 15 Ko compressés au plus, grille, panneau et agenda ensemble', () => {
  const nom = (n: number) => `Open national fictif des jeux de combat numéro ${n}, étape d’Abomey-Calavi 2026`;
  const jourDu = (n: number) => `2026-10-${String(1 + (n % 31)).padStart(2, '0')}`;
  const tournois = Array.from({ length: 40 }, (_, n) =>
    tournoi({
      slug: `open-national-fictif-${n}`,
      nom: nom(n),
      debut: n < 3 ? '2026-10-01' : jourDu(n),
      fin: n < 3 ? '2026-10-31' : jourDu(n),
    }),
  );
  const calendrier = mois('2026-10', parJour(tournois));
  const adresse = (slug: string) => `/tournois/${slug}`;
  const html = renderToStaticMarkup(
    <>
      <Calendar
        langue="fr"
        calendrier={calendrier}
        jour="2026-10-10"
        adresse={adresse}
        adresseJour={(jour) => `/calendrier?mois=2026-10&jour=${Number(jour.slice(8))}`}
      />
      <CalendarDay
        langue="fr"
        jour="2026-10-10"
        tournois={tournoisDuJour(calendrier, '2026-10-10')}
        adresse={adresse}
      />
      <Agenda langue="fr" calendrier={calendrier} depuis="2026-10-01" adresse={adresse} />
    </>,
  );

  expect(gzipSync(html).length).toBeLessThanOrEqual(15 * 1024);
});
