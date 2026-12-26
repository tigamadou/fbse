import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { formaterDate, formaterNombre } from '@/i18n/formats';
import { Card } from './Card';

const rendre = renderToStaticMarkup;
const joueur = { type: 'joueur', langue: 'fr', href: '/joueurs/kp', pseudo: 'Kpakpato' } as const;
const team = { type: 'team', langue: 'fr', href: '/teams/ctn', nom: 'Cotonou Titans', tag: 'CTN' } as const;
const tournoi = {
  type: 'tournoi',
  langue: 'fr',
  href: '/tournois/coupe',
  titre: 'Coupe du Bénin',
  code: 'JDF',
  statut: 'inscriptions-ouvertes',
} as const;

test.each([
  [joueur, 'Kpakpato'],
  [team, 'Cotonou Titans'],
  [tournoi, 'Coupe du Bénin'],
])('chaque type de carte contient un seul lien, qui porte le nom', (carte, nom) => {
  const html = rendre(<Card {...carte} />);

  expect(html).toContain(`<article class="c-card c-card--${carte.type}">`);
  expect(html.match(/<a /g)).toHaveLength(1);
  expect(html).toContain(`<h3 class="c-card__titre"><a class="c-card__lien" href="${carte.href}">${nom}</a>`);
});

test('le niveau du titre est choisi par la page', () => {
  expect(rendre(<Card {...joueur} niveau={2} />)).toContain('<h2 class="c-card__titre">');
});

test.each([
  [joueur, 'KP'],
  [team, 'CTN'],
  [tournoi, 'JDF'],
])('sans image, affiche initiales, tag ou code', (carte, repli) => {
  const html = rendre(<Card {...carte} />);

  expect(html).toContain(`<span class="c-card__vignette" aria-hidden="true">${repli}</span>`);
  expect(html).not.toContain('<img');
});

test.each([
  [joueur, 52],
  [team, 52],
  [tournoi, 40],
])("avec image, l'image est décorative et différée", (carte, cote) => {
  const image = { src: '/a.png', srcSet: '/a.png 1x, /b.png 2x', sizes: '52px' };
  const html = rendre(<Card {...carte} image={image} />);

  expect(html).toMatch(/<img [^>]*alt=""/);
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('decoding="async"');
  expect(html).toContain('srcSet="/a.png 1x, /b.png 2x"');
  expect(html).toContain('sizes="52px"');
  expect(html).toContain(`width="${cote}" height="${cote}"`);
});

test('écrit les métadonnées du joueur et de la team', () => {
  const carteJoueur = rendre(
    <Card {...joueur} departement="Littoral" team="[CTN] Cotonou Titans" jeux={['Jeu A', 'Jeu B']} />,
  );
  expect(carteJoueur).toContain('<p class="c-card__ligne">Littoral · [CTN] Cotonou Titans</p>');
  expect(carteJoueur).toContain('<p class="c-card__ligne c-card__ligne--discrete">Jeu A · Jeu B</p>');

  const carteTeam = rendre(<Card {...team} jeu="Jeu A" ville="Cotonou" joueurs={8} podiums={5} />);
  expect(carteTeam).toContain('<span class="c-card__tag">[CTN]</span>');
  expect(carteTeam).toContain('<p class="c-card__ligne">Jeu A · Cotonou</p>');
  expect(carteTeam).toContain('<p class="c-card__ligne c-card__ligne--discrete">8 joueurs · 5 podiums</p>');
});

test.each([joueur, team, tournoi])(
  "n'écrit ni séparateur orphelin ni ligne vide quand les données manquent",
  (carte) => {
    const html = rendre(<Card {...carte} />);

    expect(html).not.toContain('·');
    expect(html).not.toContain('<p');
  },
);

test('ne laisse pas de séparateur avec une seule donnée ou une liste vide', () => {
  const html = rendre(<Card {...joueur} team="Titans" jeux={[]} />);

  expect(html).toContain('<p class="c-card__ligne">Titans</p>');
  expect(html).not.toContain('·');
  expect(html).not.toContain('c-card__ligne--discrete');
});

test('accorde joueur et podium au singulier', () => {
  expect(rendre(<Card {...team} joueurs={1} podiums={1} />)).toContain('1 joueur · 1 podium<');
  expect(rendre(<Card {...team} langue="en" joueurs={1} podiums={1} />)).toContain('1 player · 1 podium<');
  expect(rendre(<Card {...team} langue="en" joueurs={0} />)).toContain('0 players<');
});

test("écrit le nombre d'inscrits, sans barre", () => {
  const html = rendre(<Card {...tournoi} inscrits={1096} places={1128} />);

  expect(html).toContain(`${formaterNombre(1096, 'fr')} / ${formaterNombre(1128, 'fr')} inscrits`);
  expect(html).not.toContain('<progress');
  expect(rendre(<Card {...tournoi} inscrits={96} />)).toContain('>96 inscrits<');
  expect(rendre(<Card {...tournoi} inscrits={1} />)).toContain('>1 inscrit<');
  expect(rendre(<Card {...tournoi} langue="en" inscrits={96} places={128} />)).toContain('96 / 128 registered');
  expect(rendre(<Card {...tournoi} places={128} />)).not.toContain('128');
});

test('date le tournoi avec formaterDate dans la langue', () => {
  const date = new Date('2026-10-24T09:00:00Z');

  expect(rendre(<Card {...tournoi} date={date} lieu="Cotonou" />)).toContain(`${formaterDate(date, 'fr')} · Cotonou`);
  expect(rendre(<Card {...tournoi} langue="en" date={date} />)).toContain(formaterDate(date, 'en'));
});

test("l'en-tête du tournoi porte le label dense, s'il existe, et le statut", () => {
  const html = rendre(<Card {...tournoi} label="officiel" />);

  expect(html).toContain('c-label--officiel c-label--dense');
  expect(html).toContain('c-status--inscriptions-ouvertes');
  expect(rendre(<Card {...tournoi} />)).not.toContain('c-label');
});

const photo = { ...tournoi, avecPhoto: true, image: { src: '/a.png', srcSet: '/a.png 1x' } } as const;

test('la variante photo montre le statut blanc et un seul lien', () => {
  const html = rendre(<Card {...photo} />);

  expect(html).toContain('<article class="c-card c-card--tournoi c-card--photo">');
  expect(html.match(/<a /g)).toHaveLength(1);
  expect(html).toContain('c-status--inscriptions-ouvertes c-status--sur-photo');
  expect(html).toMatch(/<img [^>]*alt=""/);
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('srcSet="/a.png 1x"');
  expect(html).toContain('c-card__voile');
});

test('sans image, affiche le code du jeu sur fond neutre', () => {
  const html = rendre(<Card {...photo} image={undefined} />);

  expect(html).toContain('<span class="c-card__code" aria-hidden="true">JDF</span>');
  expect(html).not.toContain('<img');
  expect(html).not.toContain('c-card__voile');
});

test("la variante photo n'affiche ni label, ni date, ni lieu, ni inscrits", () => {
  const html = rendre(
    <Card {...photo} label="officiel" date={new Date('2026-10-24T09:00:00Z')} lieu="Cotonou" inscrits={96} />,
  );

  expect(html).not.toContain('c-label');
  expect(html).not.toContain('<p');
});

test.each([
  [joueur, 'Kpakpato'],
  [team, 'Cotonou Titans'],
  [tournoi, 'Coupe du Bénin'],
  [{ ...tournoi, avecPhoto: true }, 'Coupe du Bénin'],
])('sans href, aucun lien et le titre reste dans son niveau', (carte, nom) => {
  const html = rendre(<Card {...carte} href={undefined} />);

  expect(html).not.toContain('<a ');
  expect(html).toContain(`<h3 class="c-card__titre">${nom}`);
});

test('sans href, la team garde son tag', () => {
  expect(rendre(<Card {...team} href={undefined} />)).toContain('<span class="c-card__tag">[CTN]</span>');
});

test('langueTitre marque le titre seul', () => {
  const html = rendre(<Card {...tournoi} langue="en" langueTitre="fr" />);

  expect(html.match(/lang="fr"/g)).toHaveLength(1);
  expect(html).toContain('<h3 class="c-card__titre" lang="fr">');
});

test('langueTitre égale à la langue de la page : aucun lang', () => {
  expect(rendre(<Card {...tournoi} langueTitre="fr" />)).not.toContain('lang=');
});

const avecPhoto = { ...tournoi, avecPhoto: true, image: { src: '/a.png', srcSet: '/a.png 1x', sizes: '296px' } };
const IMG =
  '<img src="/a.png" srcSet="/a.png 1x" sizes="296px" alt="" width="320" height="180" loading="lazy" decoding="async"/>';

test('par défaut, la photo d’un tournoi est une image ordinaire : balisage inchangé', () => {
  const html = rendre(<Card {...avecPhoto} />);

  expect(html).toContain(`<div class="c-card__media">${IMG}<span class="c-card__voile"></span>`);
  expect(html).not.toContain('noscript');
  expect(html).not.toContain('c-photo__attente');
});

test('à l’approche, la photo d’un tournoi n’est d’abord rendue que pour les navigateurs sans JavaScript', () => {
  const html = rendre(<Card {...avecPhoto} aLApproche />);

  expect(html).toContain(
    `<div class="c-card__media"><noscript>${IMG}</noscript><span class="c-photo__attente"></span><span class="c-card__voile"></span>`,
  );
  expect(html.match(/<img /g)).toHaveLength(1);
});

test('« aLApproche » est sans effet sans photo', () => {
  expect(rendre(<Card {...tournoi} image={avecPhoto.image} aLApproche />)).toBe(
    rendre(<Card {...tournoi} image={avecPhoto.image} />),
  );
  expect(rendre(<Card {...tournoi} avecPhoto aLApproche />)).toBe(rendre(<Card {...tournoi} avecPhoto />));
});

test.each([
  ['fr', 8, '8\u00a0membres'],
  ['fr', 1, '1\u00a0membre'],
  ['fr', 0, '0\u00a0membre'],
  ['en', 0, '0\u00a0members'],
  ['en', 1, '1\u00a0member'],
  ['fr', 1200, '1\u202f200\u00a0membres'],
] as const)('en %s, écrit %i membres sans coupure entre nombre et mot', (langue, membres, texte) => {
  expect(rendre(<Card {...team} langue={langue} membres={membres} />)).toContain(
    `<p class="c-card__ligne c-card__ligne--discrete">${texte}</p>`,
  );
});

test('les membres viennent en tête de la ligne d’effectif', () => {
  expect(rendre(<Card {...team} membres={8} podiums={2} />)).toContain('8\u00a0membres · 2 podiums<');
});

test('une carte de joueur nommé porte son nom sous le pseudo, hors du lien', () => {
  const html = rendre(<Card {...joueur} nom="Rodrigue Ahouansou" departement="Littoral" />);

  expect(html).toContain('>Kpakpato</a></h3><p class="c-card__nom">Rodrigue Ahouansou</p><p class="c-card__ligne">');
  expect(html.match(/<a /g)).toHaveLength(1);
});

test('sans nom, aucune ligne', () => {
  expect(rendre(<Card {...joueur} />)).not.toContain('c-card__nom');
});
