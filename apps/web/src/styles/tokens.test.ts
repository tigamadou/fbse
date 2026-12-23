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
    ['$tracking-title', '0.01em'],
    ['$tracking-status', '0.06em'],
    ['$tracking-kicker', '0.08em'],
    ['$qr-size-min', '120px'],
    ['$qr-size-mobile', '200px'],
    ['$qr-size-panel', '240px'],
    ['$qr-size-fullscreen', '320px'],
    ["map.get($breakpoints, 'nav')", '1280px'],
  ])('expose %s avec la valeur %s', (token, attendu) => {
    expect(valeur(token)).toBe(valeur(attendu));
  });

  test.each([
    ['button', '15px', '15px', '1'],
    ['field', '16px', '16px', '1.4'],
    ['logo-compact', '26px', '26px', '1'],
    ['logo', '30px', '30px', '1'],
    ['logo-pied', '34px', '34px', '1'],
  ])("ajoute %s à l'échelle typographique", (cle, mobile, desktop, lh) => {
    expect([valeur(echelle(cle, 'mobile')), valeur(echelle(cle, 'desktop')), valeur(echelle(cle, 'lh'))]).toEqual([
      mobile,
      desktop,
      lh,
    ]);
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

  test("l'en-tête passe à sa grande hauteur à nav", () => {
    expect(compiler("@use 'base/root';")).toMatch(/@media \(min-width: 1280px\) \{\s*:root \{\s*--header-h: 72px;/);
  });
});
