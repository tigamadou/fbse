import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Button } from './Button';

const rendre = renderToStaticMarkup;

test('un bouton de type button sans href', () => {
  expect(rendre(<Button>Envoyer</Button>)).toMatch(/^<button [^>]*type="button"[^>]*>Envoyer<\/button>$/);
});

test('un lien avec href', () => {
  const html = rendre(<Button href="/contact">Écrire</Button>);

  expect(html).toMatch(/^<a [^>]*href="\/contact"[^>]*>Écrire<\/a>$/);
  expect(html).not.toContain('aria-');
});

test('applique principal et 44 par défaut', () => {
  expect(rendre(<Button>A</Button>)).toContain('class="c-button c-button--principal c-button--44"');
});

test('marque variante, taille et pleine largeur', () => {
  const html = rendre(
    <Button variante="tertiaire" taille={40} pleineLargeur>
      A
    </Button>,
  );

  expect(html).toContain('class="c-button c-button--tertiaire c-button--40 c-button--pleine"');
});

test("l'icône est cachée aux lecteurs d'écran et précède le libellé", () => {
  const html = rendre(<Button icone={<svg />}>Partager</Button>);

  expect(html).toContain('<span class="c-button__icone" aria-hidden="true"><svg></svg></span>Partager</button>');
});

test('en cours : inactif, aria-busy, libellé conservé', () => {
  const html = rendre(<Button enCours>Envoyer</Button>);

  expect(html).toContain('disabled=""');
  expect(html).toContain('aria-busy="true"');
  expect(html).toContain('>Envoyer</button>');
});

test("un lien en cours n'a plus de href et s'annonce désactivé", () => {
  const html = rendre(
    <Button href="/contact" enCours>
      Écrire
    </Button>,
  );

  expect(html).not.toContain('href');
  expect(html).toContain('role="link"');
  expect(html).toContain('aria-disabled="true"');
  expect(html).toContain('aria-busy="true"');
});

test('un lien désactivé est traité de même, sans aria-busy', () => {
  const html = rendre(
    <Button href="/contact" disabled>
      Écrire
    </Button>,
  );

  expect(html).not.toContain('href');
  expect(html).not.toContain('aria-busy');
  expect(html).toContain('aria-disabled="true"');
  expect(html).toContain('disabled=""');
});

test('un lien inactif ne réagit plus au clic', () => {
  const clic = () => {};

  expect(Button({ href: '/', onClick: clic, children: 'A' })).toHaveProperty('props.onClick', clic);
  expect(Button({ href: '/', onClick: clic, enCours: true, children: 'A' })).toHaveProperty('props.onClick', undefined);
});

test('transmet type submit, name, aria-controls et className', () => {
  const html = rendre(
    <Button type="submit" name="action" aria-controls="panneau" className="p-page__envoi">
      A
    </Button>,
  );

  expect(html).toContain('type="submit"');
  expect(html).toContain('name="action"');
  expect(html).toContain('aria-controls="panneau"');
  expect(html).toContain('class="c-button c-button--principal c-button--44 p-page__envoi"');
});

test('transmet download et aria-label à un lien', () => {
  const html = rendre(
    <Button href="/qr/t/otk3.svg" download="fbse-t-otk3.svg" aria-label="Télécharger">
      SVG
    </Button>,
  );

  expect(html).toContain('download="fbse-t-otk3.svg"');
  expect(html).toContain('aria-label="Télécharger"');
});
