import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Calendrier } from '@/api/calendrier';
import type { Langue } from '@/i18n/langues';
import { DECEMBRE, mois, parJour, tournoi } from '../../app/[langue]/(demo)/demo/composants/c-calendar/donnees';
import { Calendar } from './Calendar';

afterEach(() => {
  vi.unstubAllEnvs();
});

type Options = { langue?: Langue; jour?: string; adresse?: (slug: string) => string | undefined };
const rendre = (calendrier: Calendrier, { langue = 'fr', jour = '2026-10-10', adresse }: Options = {}) =>
  renderToStaticMarkup(
    <Calendar
      langue={langue}
      calendrier={calendrier}
      jour={jour}
      adresse={adresse ?? ((slug) => `/t/${slug}`)}
      adresseJour={(j) => `/c?jeu=x&jour=${j}`}
    />,
  );
const compte = (html: string, motif: RegExp) => html.match(motif)?.length ?? 0;
/** La case d'un jour : de son `<td` au suivant. */
const caseDu = (html: string, jour: string) =>
  html.split('<td').find((c) => c.includes(`<time dateTime="${jour}"`)) ?? '';
const texte = (html: string) => html.replace(/<[^>]+>/g, '');
const unJour = (nombre: number, partiel: Partial<Calendrier> = {}) =>
  mois(
    '2026-10',
    parJour(Array.from({ length: nombre }, (_, i) => tournoi({ slug: `t${i}`, nom: `Tournoi ${i}` }))),
    partiel,
  );

describe('la grille', () => {
  test('un tableau, sa légende et sept colonnes nommées', () => {
    const html = rendre(mois('2026-10'));

    expect(compte(html, /<table /g)).toBe(1);
    expect(html).toContain('<caption class="u-sr-only">Octobre 2026</caption>');
    expect(compte(html, /<th scope="col"/g)).toBe(7);
    expect(html).toContain('abbr="lundi"');
    expect(html).toContain('<span aria-hidden="true">Lun</span><span class="u-sr-only">lundi</span>');
    expect(html).not.toContain('role="grid"');
  });

  test.each([
    ['2026-10', 5],
    ['2026-08', 6],
    ['2027-02', 4],
  ])('une ligne par semaine (%s)', (aaaaMm, semaines) => {
    const corps = rendre(mois(aaaaMm)).split('<tbody>')[1] ?? '';

    expect(compte(corps, /<tr>/g)).toBe(semaines);
    expect(compte(corps, /<td /g)).toBe(semaines * 7);
  });
});

describe('les tournois d’un jour', () => {
  test('un jour vide le dit', () => {
    const vide = caseDu(rendre(mois('2026-10')), '2026-10-12');

    expect(texte(vide)).toContain('12 octobre, aucun tournoi');
    expect(vide).not.toContain('<ul');
  });

  test.each([1, 3])('%s tournois : tous nommés, sans « + n »', (nombre) => {
    const c = caseDu(rendre(unJour(nombre)), '2026-10-10');

    expect(compte(c, /<li/g)).toBe(nombre);
    expect(c).not.toContain('__plus');
  });

  test('quatre : trois nommés et « + 1 »', () => {
    const c = caseDu(rendre(unJour(4)), '2026-10-10');

    expect(compte(c, /<li/g)).toBe(3);
    expect(c).toContain('<span aria-hidden="true">+\u00a01</span>');
    expect(c).toContain('1\u00a0autre tournoi le 10 octobre');
  });

  test('cinq : « + 2 » mène au jour', () => {
    const c = caseDu(rendre(unJour(5)), '2026-10-10');

    expect(c).toContain('<a class="c-calendar__plus" href="/c?jeu=x&amp;jour=2026-10-10">');
    expect(c).toContain('<span class="u-sr-only">2\u00a0autres tournois le 10 octobre</span>');
    expect(texte(c)).toContain('10 octobre, 5\u00a0tournois');
  });

  test('une entrée dit le code du jeu et le nom, et mène au tournoi', () => {
    const c = caseDu(rendre(unJour(1)), '2026-10-10');

    expect(c).toContain('<a class="c-calendar__entree" href="/t/t0">');
    expect(c).toContain('<span class="c-calendar__code">JC</span> <span class="c-calendar__nom">Tournoi 0</span>');
  });

  test('plusieurs jeux : « + n » après le premier code ; aucun jeu : pas de code', () => {
    const jeux = ['A', 'B', 'C'].map((code) => ({ slug: code, nom: code, code }));
    const html = rendre(mois('2026-10', parJour([tournoi({ jeux })])));

    expect(html).toContain('<span class="c-calendar__code">A +\u00a02</span>');
    expect(rendre(mois('2026-10', parJour([tournoi({ jeux: [] })])))).not.toContain('__code');
  });

  test('sans adresse, l’entrée est du texte', () => {
    const c = caseDu(rendre(unJour(1), { adresse: () => undefined }), '2026-10-10');

    expect(c).toContain('<span class="c-calendar__entree">');
    expect(compte(c, /<a /g)).toBe(1);
  });
});

describe('les liens de jour', () => {
  test('chaque jour du mois mène à son adresse, telle quelle', () => {
    const html = rendre(mois('2026-10'));

    expect(compte(html, /<a /g)).toBe(31);
    expect(caseDu(html, '2026-10-12')).toContain('href="/c?jeu=x&amp;jour=2026-10-12"');
  });

  test('hors du mois : ni lien sur le numéro ni sur « + n », mais les tournois', () => {
    const tournois = [1, 2, 3, 4].map((n) => tournoi({ slug: `n${n}`, debut: '2026-11-01' }));
    const c = caseDu(rendre(mois('2026-10', parJour(tournois))), '2026-11-01');

    expect(c).toContain('is-hors-mois');
    expect(c).toContain('<span class="c-calendar__numero">');
    expect(c).toContain('<span class="c-calendar__plus">');
    expect(c).not.toContain('jour=');
    expect(compte(c, /href="\/t\//g)).toBe(3);
  });
});

describe('aujourd’hui et le jour choisi', () => {
  test('un seul jour choisi, une seule case d’aujourd’hui', () => {
    const html = rendre(mois('2026-10'));

    expect(compte(html, /aria-current="true"/g)).toBe(1);
    expect(compte(html, /aria-current="date"/g)).toBe(1);
    expect(caseDu(html, '2026-10-10')).toContain('is-choisi');
    expect(texte(caseDu(html, '2026-10-10'))).toContain('10 octobre, aucun tournoi, jour affiché');
    expect(caseDu(html, '2026-10-06')).toContain('is-aujourdhui');
    expect(texte(caseDu(html, '2026-10-06'))).toContain('aujourd’hui');
    expect(caseDu(html, '2026-10-06')).toContain(
      '<span class="c-calendar__aujourdhui" aria-hidden="true">Auj.</span>',
    );
  });

  test('la pastille est hors du lien', () => {
    expect(caseDu(rendre(mois('2026-10')), '2026-10-06')).toMatch(/<\/a><span class="c-calendar__aujourdhui"/);
  });

  test('les deux sur le même jour', () => {
    const c = caseDu(rendre(mois('2026-10'), { jour: '2026-10-06' }), '2026-10-06');

    expect(c).toContain('aria-current="true"');
    expect(c).toContain('aria-current="date"');
    expect(texte(c)).toContain('jour affiché, aujourd’hui');
  });

  test('aujourd’hui hors de la grille : ni repère ni pastille', () => {
    const html = rendre(mois('2026-10', {}, { aujourdhui: '2027-03-01' }));

    expect(html).not.toContain('aria-current="date"');
    expect(html).not.toContain('__aujourdhui');
  });
});

describe('plusieurs jours, deux années', () => {
  test('le tournoi figure chaque jour, avec sa période masquée', () => {
    const html = rendre(DECEMBRE, { jour: '2026-12-14' });

    for (const jour of ['2026-12-14', '2026-12-25', '2026-12-31', '2027-01-01', '2027-01-03']) {
      expect(caseDu(html, jour)).toContain('href="/t/hiver"');
      expect(caseDu(html, jour)).toContain(
        '<span class="u-sr-only"> du 14 décembre 2026 au 3 janvier 2027</span>',
      );
    }
    expect(caseDu(html, '2026-12-13')).not.toContain('/t/hiver');
    expect(html).toContain('<caption class="u-sr-only">Décembre 2026</caption>');
  });

  test('dans la même année, la période ne la redit pas', () => {
    const html = rendre(mois('2026-10', parJour([tournoi({ fin: '2026-10-12' })])));

    expect(html).toContain('<span class="u-sr-only"> du 10 octobre au 12 octobre</span>');
  });
});

describe('langues', () => {
  test('les noms restés en français portent leur langue en anglais seulement', () => {
    expect(rendre(unJour(1))).not.toContain('lang=');
    expect(rendre(unJour(1), { langue: 'en' })).toContain('<span class="c-calendar__nom" lang="fr">');
  });

  test('en anglais, aucun texte d’interface français', () => {
    const html = rendre(mois('2026-10', parJour([tournoi({ langue: 'en', fin: '2026-10-12' })])), { langue: 'en' });

    expect(html).toContain('October 2026');
    expect(html).toContain('from 10 October to 12 October');
    expect(texte(caseDu(html, '2026-10-06'))).toContain('6 October, no tournament, today');
    expect(texte(caseDu(html, '2026-10-10'))).toContain('1\u00a0tournament, day shown');
    expect(html).not.toMatch(/octobre|tournoi|lundi|Auj\.|affiché/);
  });

  test.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])('les mêmes cases quel que soit le fuseau (%s)', (fuseau) => {
    const attendu = rendre(DECEMBRE);
    vi.stubEnv('TZ', fuseau);

    expect(rendre(DECEMBRE)).toBe(attendu);
  });
});
