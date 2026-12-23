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

const options = [
  { valeur: 'a', libelle: 'Premier' },
  { valeur: 'b', libelle: 'Second' },
];

describe('liste', () => {
  test('la valeur choisie d’une liste est sélectionnée', () => {
    const html = rendre({ type: 'liste', nom: 'x', libelle: 'X', textes, options, valeur: 'b' });

    expect(html).toContain('<option value="b" selected="">Second</option>');
    expect(html).not.toContain('value="a" selected');
  });

  test('l’invite est la première option, sans valeur', () => {
    const html = rendre({ type: 'liste', nom: 'x', libelle: 'X', textes, options, invite: 'Choisir' });

    expect(html).toMatch(/<select [^>]*><option value="" selected="">Choisir<\/option>/);
  });
});

describe('case et interrupteur', () => {
  test.each(['case', 'interrupteur'] as const)('%s : cochée si la valeur vaut on, décochée si vide', (type) => {
    expect(rendre({ type, nom: 'x', libelle: 'X', textes, valeur: 'on' })).toContain('checked=""');
    expect(rendre({ type, nom: 'x', libelle: 'X', textes, valeur: '' })).not.toContain('checked');
  });

  test('la case précède son libellé, porte sa mention, et envoie « on » sans attribut value', () => {
    const html = rendre({ type: 'case', nom: 'x', libelle: 'J’accepte', textes, obligatoire: true, erreur: 'Non' });

    expect(html).toMatch(/<input [^>]*type="checkbox"[^>]*\/><label /);
    expect(html).not.toContain('value=');
    expect(html).not.toContain('role="switch"');
    expect(html).toContain('(obligatoire)');
    expect(html).toContain('aria-describedby="champ-x-erreur"');
  });

  test('l’interrupteur est une case de rôle switch sans mention', () => {
    const html = rendre({ type: 'interrupteur', nom: 'x', libelle: 'Alertes', textes, aide: 'Par e-mail' });

    expect(html).toContain('type="checkbox"');
    expect(html).toContain('role="switch"');
    expect(html).not.toContain('(facultatif)');
    expect(html).toContain('aria-describedby="champ-x-aide"');
  });
});

describe('radios', () => {
  const groupe: FieldProps = { type: 'radios', nom: 'x', libelle: 'Mode', textes, options, erreur: 'Choisissez' };

  test('le groupe radio est nommé et son erreur reliée', () => {
    const html = rendre(groupe);

    expect(html).toMatch(/<fieldset [^>]*role="radiogroup"/);
    expect(html).toContain('aria-labelledby="champ-x-legende"');
    expect(html).toMatch(/<legend [^>]*id="champ-x-legende"/);
    expect(html).toMatch(/<fieldset [^>]*aria-describedby="champ-x-erreur"[^>]*aria-invalid="true"/);
    expect(html.match(/aria-describedby="champ-x-erreur"/g)).toHaveLength(3);
  });

  test('le premier radio porte l’identifiant visé par le résumé', () => {
    const html = rendre(groupe);

    expect(html).toContain('id="champ-x" ');
    expect(html).toContain('id="champ-x-1"');
    expect(html).toContain('for="champ-x-1"');
  });

  test('la valeur choisie est cochée', () => {
    const html = rendre({ ...groupe, type: 'radios', options, valeur: 'b' });

    expect(html).toMatch(/<input [^>]*id="champ-x-1"[^>]*checked=""/);
    expect(html.match(/checked/g)).toHaveLength(1);
  });

  test('sans options, il reste la légende et l’aide', () => {
    const html = rendre({ type: 'radios', nom: 'x', libelle: 'Mode', textes, options: [], aide: 'Bientôt' });

    expect(html).toContain('<legend');
    expect(html).toContain('Bientôt');
    expect(html).not.toContain('<input');
    expect(html).not.toContain('aria-invalid');
  });
});

test('un fichier ne rend pas de valeur', () => {
  const inattendu = { valeur: 'secret.pdf' } as object;
  const html = rendre({ type: 'fichier', nom: 'x', libelle: 'X', textes, accept: '.pdf', ...inattendu });

  expect(html).toContain('type="file"');
  expect(html).toContain('accept=".pdf"');
  expect(html).not.toContain('secret.pdf');
});

describe('zone de texte', () => {
  const zone: FieldProps = { type: 'zone-de-texte', nom: 'x', libelle: 'X', textes, maxLength: 100 };

  test('le compteur part de la longueur de la valeur', () => {
    const html = rendre({ ...zone, type: 'zone-de-texte', maxLength: 100, valeur: 'Bonjour' });

    expect(html).toContain('>7 / 100</');
    expect(html).toContain('rows="7"');
    expect(html).toContain('maxLength="100"');
    expect(html).not.toContain('aria-live');
  });

  test('le compteur est décrit après l’aide et l’erreur', () => {
    const html = rendre({ ...zone, type: 'zone-de-texte', maxLength: 100, lignes: 3, aide: 'A', erreur: 'E' });

    expect(html).toContain('rows="3"');
    expect(html).toContain('aria-describedby="champ-x-aide champ-x-erreur champ-x-compteur"');
    expect(html).toContain('id="champ-x-compteur"');
  });
});
