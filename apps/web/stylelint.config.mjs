const PREFIXES = '^(l|c|p|u|is|has)-[a-z0-9]+(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$';

/** @type {import('stylelint').Config} */
const config = {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    'at-rule-disallowed-list': [['import'], { message: 'Utiliser @use ou @forward, jamais @import' }],
    'color-no-hex': [true, { message: 'Couleur en dur : utiliser un token de abstracts/_tokens.scss' }],
    'color-named': ['never', { message: 'Couleur en dur : utiliser un token de abstracts/_tokens.scss' }],
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch'],
      { message: 'Couleur en dur : utiliser un token de abstracts/_tokens.scss' },
    ],
    'declaration-property-value-disallowed-list': [
      { '/^(font-size|margin|padding|gap|row-gap|column-gap|border-radius|box-shadow)/': ['/\\d(px|rem)/'] },
      { message: 'Taille en dur : utiliser sp(), type() ou un token de abstracts/_tokens.scss' },
    ],
    'selector-class-pattern': [
      PREFIXES,
      { resolveNestedSelectors: true, message: 'Classe BEM attendue, avec un préfixe l-, c-, p-, u-, is- ou has-' },
    ],
  },
  overrides: [
    {
      files: ['src/styles/abstracts/**'],
      rules: {
        'color-no-hex': null,
        'function-disallowed-list': null,
        'declaration-property-value-disallowed-list': null,
      },
    },
  ],
};

export default config;
