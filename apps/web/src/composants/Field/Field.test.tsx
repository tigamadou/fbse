import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { Field, type FieldProps } from './Field';

const textes = { obligatoire: 'obligatoire', facultatif: 'facultatif' };
const rendre = (p: FieldProps) => renderToStaticMarkup(<Field {...p} />);

describe('saisies d’une ligne', () => {
  test.each([
    ['texte', 'text'],
    ['email', 'email'],
    ['telephone', 'tel'],
    ['nombre', 'number'],
    ['date', 'date'],
    ['mot-de-passe', 'password'],
  ] as const)('%s rend un champ de type %s', (type, attendu) => {
    const html = rendre({ type, nom: 'x', libelle: 'X', textes });

    expect(html).toContain(`type="${attendu}"`);
    expect(html).toContain(`class="c-field c-field--${type}"`);
  });

  test('seul le nombre demande un clavier numérique', () => {
    expect(rendre({ type: 'nombre', nom: 'x', libelle: 'X', textes })).toContain('inputMode="numeric"');
    expect(rendre({ type: 'texte', nom: 'x', libelle: 'X', textes })).not.toContain('inputMode');
  });

  test('les attributs de saisie sont transmis', () => {
    const html = rendre({
      type: 'nombre',
      nom: 'x',
      libelle: 'X',
      textes,
      autoComplete: 'off',
      placeholder: 'Ex. 16',
      min: 2,
      max: 256,
      maxLength: 3,
      valeur: '16',
    });

    for (const attribut of ['autoComplete="off"', 'placeholder="Ex. 16"', 'min="2"', 'max="256"', 'maxLength="3"']) {
      expect(html).toContain(attribut);
    }
    expect(html).toContain('value="16"');
    expect(html).toContain('name="x"');
  });

  test('le libellé vise le champ', () => {
    const html = rendre({ type: 'texte', nom: 'pseudo', libelle: 'Pseudo', textes });

    expect(html).toMatch(/<label [^>]*for="champ-pseudo"/);
    expect(html).toMatch(/<input [^>]*id="champ-pseudo"/);
  });

  test('un identifiant donné remplace celui par défaut', () => {
    const html = rendre({ type: 'texte', nom: 'pseudo', id: 'autre', libelle: 'Pseudo', textes });

    expect(html).toContain('for="autre"');
    expect(html).toContain('id="autre"');
  });
});

describe('mention, aide et erreur', () => {
  test('la mention obligatoire ou facultatif est écrite', () => {
    const obligatoire = rendre({ type: 'texte', nom: 'x', libelle: 'X', textes, obligatoire: true });
    const facultatif = rendre({ type: 'texte', nom: 'x', libelle: 'X', textes });

    expect(obligatoire).toContain('(obligatoire)');
    expect(obligatoire).toContain('required=""');
    expect(facultatif).toContain('(facultatif)');
    expect(facultatif).not.toContain('required');
  });

  test('aide et erreur sont reliées par aria-describedby, dans cet ordre', () => {
    const html = rendre({ type: 'email', nom: 'x', libelle: 'X', textes, aide: 'Une aide', erreur: 'Une erreur' });

    expect(html).toContain('aria-describedby="champ-x-aide champ-x-erreur"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('has-error');
    expect(html.indexOf('</label>')).toBeLessThan(html.indexOf('id="champ-x-aide"'));
    expect(html.indexOf('id="champ-x-aide"')).toBeLessThan(html.indexOf('<input'));
    expect(html.indexOf('<input')).toBeLessThan(html.indexOf('id="champ-x-erreur"'));
  });

  test('sans aide ni erreur, ni aria-describedby ni aria-invalid', () => {
    const html = rendre({ type: 'texte', nom: 'x', libelle: 'X', textes });

    expect(html).not.toContain('aria-describedby');
    expect(html).not.toContain('aria-invalid');
    expect(html).not.toContain('has-error');
  });

  test('un champ désactivé porte disabled', () => {
    const html = rendre({ type: 'texte', nom: 'x', libelle: 'X', textes, desactive: true });

    expect(html).toContain('disabled=""');
    expect(html).toContain('is-disabled');
  });
});

test('un mot de passe ne rend jamais de valeur', () => {
  const html = rendre({ type: 'mot-de-passe', nom: 'x', libelle: 'X', textes, valeur: 'secret-factice' });

  expect(html).not.toContain('secret-factice');
});
