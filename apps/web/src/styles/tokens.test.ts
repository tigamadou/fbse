import { compileString } from 'sass';
import { describe, expect, test } from 'vitest';

const compiler = (source: string) =>
  compileString(`@use 'sass:map';\n@use 'abstracts' as *;\n${source}`, { loadPaths: [import.meta.dirname] }).css;

/** Valeur CSS d'une expression Sass, telle que le compilateur l'écrit. */
const valeur = (expression: string) => compiler(`.t { v: #{${expression}}; }`).match(/v: (.*);/)?.[1];

const echelle = (cle: string, mesure: string) => `map.get(map.get($type-scale, '${cle}'), ${mesure})`;

describe('tokens', () => {
  test.each([
    ['$color-field-border', '#8a8a8a'],
    ['$color-action-hover', '#333'],
    ['$color-line-strong', '#c8c8c8'],
    ['$color-surface-neutral', '#f0f0f0'],
    ['$color-status-soon-bg', '#f0f0f0'],
    ['$color-status-cancelled-bg', '#f7f7f7'],
    ['$color-dark-line-strong', '#3a3a3a'],
    ['$color-overlay', 'rgb(20 20 20 / 55%)'],
    ['$shadow-dialog', '0 8px 32px rgb(0 0 0 / 12%)'],
    ['$radius-sheet', '14px'],
    ['$dialog-width', '480px'],
    ['$control-sm', '40px'],
    ['$control-md', '44px'],
    ['$control-lg', '48px'],
    ['$tap-target', '44px'],
    ['$tracking-button', '0.05em'],
    ['$avatar-xs', '28px'],
    ['$avatar-sm', '36px'],
    ['$avatar-md', '52px'],
    ['$avatar-lg', '64px'],
    ['$focus-ring-on-dark', '2px solid #fff'],
    ['$match-row-narrow', '320px'],
    ['$profile-aside-width', '320px'],
    ['$tracking-title', '0.01em'],
    ['$tracking-status', '0.06em'],
    ['$tracking-kicker', '0.08em'],
    ['$qr-size-min', '120px'],
    ['$qr-size-mobile', '200px'],
    ['$qr-size-panel', '240px'],
    ['$qr-size-fullscreen', '320px'],
    ["map.get($breakpoints, 'nav')", '1280px'],
    ['$color-ink-prose', '#2a2a2a'],
    ['$color-on-dark-soft', '#d6d6d6'],
    ['$color-on-dark-hover', '#ececec'],
    ['$color-on-dark-border', 'rgb(255 255 255 / 70%)'],
    ['$color-on-dark-border-soft', 'rgb(255 255 255 / 40%)'],
    ['$color-on-dark-track', 'rgb(255 255 255 / 30%)'],
    ['$color-on-dark-fill', 'rgb(255 255 255 / 10%)'],
    ['$color-kpi-cell', 'rgb(0 0 0 / 18%)'],
    ['$radius-media', '6px'],
    ['$radius-box', '8px'],
    ['$reading-width', '680px'],
    ['$article-header-width', '880px'],
    ['$article-figure-width', '1200px'],
    ['$hero-height-mobile', '640px'],
    ['$hero-height', '860px'],
    ['$hero-content-max', '900px'],
    ['$hero-text-max', '680px'],
    ['$intro-max', '640px'],
    ['$hero-nav-reserve-mobile', '84px'],
    ['$hero-nav-reserve', '170px'],
    ["map.get($coverflow-height, 'base')", '380px'],
    ["map.get($coverflow-height, 'md')", '460px'],
    ["map.get($coverflow-height, 'lg')", '540px'],
    ["map.get($coverflow-active, 'base')", '231px'],
    ["map.get($coverflow-active, 'md')", '440px'],
    ["map.get($coverflow-active, 'lg')", '600px'],
    ["map.get($coverflow-active, 'xl')", '760px'],
    ["map.get($coverflow-side, 'base')", '52px'],
    ["map.get($coverflow-side, 'md')", '96px'],
    ["map.get($coverflow-side, 'lg')", '120px'],
    ["map.get($coverflow-side, 'xl')", '150px'],
    ['$coverflow-perspective', '1800px'],
    ['$coverflow-content', '640px'],
    ['$coverflow-angle', '24deg'],
    ['$coverflow-scale', '0.9'],
    ['$icon-box-sm', '42px'],
    ['$icon-box', '48px'],
    ['$icon-size', '24px'],
    ['$stat-corner', '14px'],
    ['$join-intro-width', '380px'],
    ['$hero-counter-reserve', '55px'],
    ["map.get($coverflow-name-inset, 'base')", '18px'],
    ["map.get($coverflow-name-inset, 'md')", '36px'],
    ['$community-cover-height', '120px'],
    ['$avatar-community', '56px'],
    ['$logo-tile-height-sm', '88px'],
    ['$logo-tile-height', '104px'],
    ['$logo-tile-width-sm', '120px'],
    ['$logo-tile-width-max', '220px'],
    ['$rail-card-community', '260px'],
    ['$rail-card-tournament', '296px'],
    ['$news-thumb', '96px'],
    ['$search-width', '320px'],
    ['$glitch-offset', '5px'],
    ['$ease-wipe', 'cubic-bezier(0.76, 0, 0.24, 1)'],
    ['$ease-zoom', 'cubic-bezier(0.2, 0.6, 0.2, 1)'],
    ['$dur-glitch', '0.5s'],
    ['$dur-rise', '0.7s'],
    ['$dur-wipe', '0.85s'],
    ['$dur-fade', '1s'],
    ['$dur-game', '3.8s'],
    ['$dur-slide', '6.5s'],
    ['$dur-zoom', '7.5s'],
    ['$aside-title-width', '320px'],
    ['$timeline-date-width', '120px'],
    ['$timeline-dot', '11px'],
    ['$map-height-max', '640px'],
    ['$orgchart-width', '1000px'],
    ["map.get($portrait-width, 'base')", '64px'],
    ["map.get($portrait-width, 'md')", '120px'],
    ['$search-width-wide', '560px'],
    ["map.get($doc-icon-width, 'base')", '30px'],
    ["map.get($doc-icon-width, 'md')", '36px'],
    ["map.get($doc-icon-height, 'base')", '38px'],
    ["map.get($doc-icon-height, 'md')", '44px'],
    ['$doc-col-version', '90px'],
    ['$doc-col-date', '150px'],
    ['$doc-col-size', '80px'],
    ['$doc-col-action', '140px'],
    ['$icon-size-sm', '16px'],
    ['$row-min-height', '60px'],
    ['$event-date-width', '110px'],
    ["map.get($team-photo-height, 'base')", '180px'],
    ["map.get($team-photo-height, 'md')", '280px'],
    ['$partner-logo-height-sm', '56px'],
    ["map.get($partner-logo-height, 'institutions')", '96px'],
    ["map.get($partner-logo-height, 'federations')", '80px'],
    ["map.get($partner-logo-height, 'officiels')", '72px'],
    ["map.get($partner-logo-height, 'locaux')", '64px'],
    ['$filter-logo-rest', 'grayscale(1)'],
    ["map.get($profile-banner-height, 'base')", '96px'],
    ["map.get($profile-banner-height, 'md')", '140px'],
    ["map.get($profile-avatar-size, 'base')", '88px'],
    ["map.get($profile-avatar-size, 'md')", '136px'],
    ["map.get($team-logo-size, 'base')", '72px'],
    ["map.get($team-logo-size, 'md')", '136px'],
    ['$color-green-text', '#00653d'],
    ['$faq-width', '820px'],
    ['$contact-aside-width', '440px'],
    ['$toc-width', '280px'],
    ['$tournament-date-width', '144px'],
    ["map.get($game-banner-height, 'base')", '72px'],
    ["map.get($game-banner-height, 'md')", '120px'],
    ["map.get($game-logo-size, 'base')", '80px'],
    ["map.get($game-logo-size, 'md')", '128px'],
    [
      '$gradient-hero-mobile',
      'linear-gradient(0deg, rgb(20 20 20 / 97%) 0%, rgb(20 20 20 / 55%) 50%, rgb(20 20 20 / 15%) 100%)',
    ],
    [
      '$gradient-game-panel',
      'linear-gradient(0deg, rgb(14 14 14 / 95%) 0%, rgb(14 14 14 / 45%) 45%, rgb(14 14 14 / 5%) 100%)',
    ],
    [
      '$gradient-game-section',
      'linear-gradient(180deg, rgb(14 14 14 / 55%) 0%, rgb(14 14 14 / 20%) 45%, rgb(14 14 14 / 70%) 100%)',
    ],
    ['$gradient-kpi', 'radial-gradient(ellipse at 85% 0%, rgb(255 255 255 / 14%) 0%, transparent 55%)'],
    [
      '$gradient-glare',
      'radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgb(255 255 255 / 22%), transparent 45%)',
    ],
    ['$shadow-panel-edge', 'inset 0 0 0 1px rgb(255 255 255 / 8%)'],
    ['$filter-game-background', 'blur(30px) brightness(0.45) saturate(1.15)'],
    ['$filter-game-side', 'brightness(0.55)'],
    [
      '$gradient-hero',
      '(linear-gradient(90deg, rgb(20 20 20 / 94%) 0%, rgb(20 20 20 / 62%) 48%, rgb(20 20 20 / 18%) 100%), linear-gradient(0deg, rgb(20 20 20 / 96%) 0%, rgb(20 20 20 / 30%) 38%, transparent 62%))',
    ],
    ['$venue-thumb-width', '72px'],
    ['$venue-thumb-height', '56px'],
    ['$venue-card-ratio', "'16 / 9'"],
    ['$venue-gallery-row', '150px'],
    ["map.get($venue-photo-mobile, 'width')", '300px'],
    ["map.get($venue-photo-mobile, 'height')", '180px'],
    ['$venue-spec-label-width', '220px'],
    ["map.get($calendar-day-width, 'lg')", '260px'],
    ["map.get($calendar-day-width, 'xl')", '340px'],
    ['$calendar-cell-height', '118px'],
    ['$calendar-entry-height', '24px'],
    ['$agenda-day-height', '36px'],
    ['$bracket-node-width', '196px'],
    ['$bracket-column-gap', '52px'],
    ['$bracket-dot', '6px'],
    ['$bracket-line', '1px solid #c8c8c8'],
    ['$bracket-line-display', '2px solid #c8c8c8'],
    ['$bracket-panel-width', '360px'],
    ["map.get($minimap-size, 'width')", '172px'],
    ["map.get($minimap-size, 'height')", '124px'],
    ['$qr-size-display', '176px'],
    ["map.get($match-avatar-size, 'base')", '64px'],
    ["map.get($match-avatar-size, 'md')", '104px'],
    ['$match-winner-ring', '2px solid #141414'],
    ['$match-aside-width', '380px'],
    ['$match-capture-ratio', "'16 / 9'"],
    ['$match-col-round', '100px'],
    ['$match-col-score', '80px'],
    ['$match-date-width', '110px'],
    ['$result-feed-max', '1100px'],
    ['$result-podium-width', '420px'],
    ['$result-rank-width', '48px'],
    ['$standings-rank-width', '96px'],
    ["map.get($medal-dot, 'base')", '8px'],
    ["map.get($medal-dot, 'md')", '10px'],
    ['$group-table-width', '480px'],
    ['$group-table-name-width', '160px'],
  ])('expose %s avec la valeur %s', (token, attendu) => {
    expect(valeur(token)).toBe(valeur(attendu));
  });

  test.each([
    ['button', '15px', '15px', '1'],
    ['field', '16px', '16px', '1.4'],
    ['logo-compact', '26px', '26px', '1'],
    ['logo', '30px', '30px', '1'],
    ['logo-pied', '34px', '34px', '1'],
    ['stat', '38px', '64px', '1'],
    ['jeu', '42px', '88px', '0.9'],
    ['titre-vedette', '22px', '38px', '1.1'],
    ['jeu-code', '15px', '24px', '1'],
    ['jeu-vertical', '16px', '22px', '1'],
    ['jeu-marque', '150px', '260px', '1'],
    ['tableau', '15px', '15px', '1.4'],
    ['titre-carte-sm', '15px', '19px', '1.2'],
    ['chapo', '18px', '21px', '1.5'],
    ['article', '17px', '18px', '1.7'],
    ['article-h2', '21px', '26px', '1.3'],
    ['article-h3', '18px', '20px', '1.3'],
    ['citation', '19px', '24px', '1.45'],
    ['compteur', '18px', '18px', '1.3'],
    ['sigle', '47px', '67px', '1'],
    ['sigle-bandeau', '44px', '84px', '1'],
    ['accroche', '21px', '30px', '1.35'],
    ['chiffre', '24px', '40px', '1'],
    ['stat-clair', '22px', '30px', '1.2'],
    ['doc-ext', '8px', '9px', '1'],
    ['calendrier-entree', '12px', '12px', '1.3'],
    ['code-jeu', '9px', '9px', '1'],
    ['bracket-masque', '12px', '12px', '1.1'],
    ['bracket-meta', '12px', '12px', '1.3'],
    ['bracket-nom', '13px', '13px', '1.3'],
    ['bracket-score', '28px', '28px', '1'],
    ['affichage-titre', '26px', '26px', '1.2'],
    ['affichage-texte', '18px', '19px', '1.25'],
    ['match-nom', '17px', '36px', '1.2'],
    ['match-score', '44px', '84px', '1'],
    ['match-tiret', '24px', '40px', '1'],
  ])("ajoute %s à l'échelle typographique", (cle, mobile, desktop, lh) => {
    expect([valeur(echelle(cle, 'mobile')), valeur(echelle(cle, 'desktop')), valeur(echelle(cle, 'lh'))]).toEqual([
      mobile,
      desktop,
      lh,
    ]);
  });

  test.each([
    [7, '28px'],
    [9, '36px'],
    [11, '44px'],
    [12, '48px'],
    [16, '64px'],
    [20, '80px'],
  ])('sp(%s) vaut %s', (cle, attendu) => {
    expect(valeur(`sp(${cle})`)).toBe(attendu);
  });

  test('mq(nav) produit une media query à 1280px', () => {
    expect(compiler('.t { @include mq(nav) { v: 1; } }')).toContain('@media (min-width: 1280px)');
  });

  test('la bordure de champ contraste à 3:1 au moins sur blanc', () => {
    const couleur = valeur('$color-field-border') ?? '';
    const [r = 0, v = 0, b = 0] = [1, 3, 5].map((i) => {
      const canal = parseInt(couleur.slice(i, i + 2), 16) / 255;
      return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
    });

    expect(1.05 / (0.2126 * r + 0.7152 * v + 0.0722 * b + 0.05)).toBeGreaterThanOrEqual(3);
  });

  test.each(['$color-surface', '$color-surface-alt'])('« Actuel » contraste à 4,5:1 au moins sur %s', (fond) => {
    const luminance = (token: string) => {
      const hexa = (valeur(token) ?? '').slice(1);
      const long = hexa.length === 3 ? [...hexa].map((c) => c + c).join('') : hexa;
      const [r = 0, v = 0, b = 0] = [0, 2, 4].map((i) => {
        const canal = parseInt(long.slice(i, i + 2), 16) / 255;
        return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * v + 0.0722 * b;
    };

    expect((luminance(fond) + 0.05) / (luminance('$color-green-text') + 0.05)).toBeGreaterThanOrEqual(4.5);
  });

  test("l'en-tête passe à sa grande hauteur à nav", () => {
    expect(compiler("@use 'base/root';")).toMatch(/@media \(min-width: 1280px\) \{\s*:root \{\s*--header-h: 72px;/);
  });
});

test('le cadre du tableau tient dans l’écran', () => {
  expect(valeur('$bracket-canvas-height')).toBe('min(70dvh, 720px)');
});

test('le mode affichage ne descend pas sous 28 px à sa taille de référence', () => {
  expect(valeur('$affichage-meta')).toBe('28px');
  expect(valeur('$affichage-nom')).toBe('32px');
  expect(valeur('$affichage-direct')).toBe('44px');
});
