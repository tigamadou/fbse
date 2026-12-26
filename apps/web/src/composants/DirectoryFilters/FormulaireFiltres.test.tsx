// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { FormulaireFiltres } from './FormulaireFiltres';

const push = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push }),
}));

afterEach(() => {
  cleanup();
  push.mockReset();
});

const formulaire = (valeurs: Record<string, string>) => (
  <FormulaireFiltres action="/demo" valeurs={valeurs} aide="Aussitôt." idAide="aide">
    <input type="hidden" name="vue" value="cartes" />
    <input type="hidden" name="q" value="" />
    {Object.entries(valeurs).map(([nom, valeur]) => (
      <select key={nom} name={nom} aria-label={nom} defaultValue={valeur}>
        <option value="">Tous</option>
        <option value="a">A</option>
        <option value="b">B</option>
      </select>
    ))}
  </FormulaireFiltres>
);

const liste = (nom: string, rendu: ReturnType<typeof render>) =>
  rendu.getByRole('combobox', { name: nom }) as HTMLSelectElement;

test('un choix s’applique aussitôt, sans paramètre vide ni défilement', () => {
  const rendu = render(formulaire({ jeu: '', ville: '' }));

  fireEvent.change(liste('jeu', rendu), { target: { value: 'b' } });

  expect(push).toHaveBeenCalledExactlyOnceWith('/demo?vue=cartes&jeu=b', { scroll: false });
});

test('revenir à « tous » retire le paramètre, et sans aucun il n’y a pas de « ? »', () => {
  const rendu = render(
    <FormulaireFiltres action="/demo" valeurs={{ jeu: 'a' }} aide="Aussitôt." idAide="aide">
      <select name="jeu" aria-label="jeu" defaultValue="a">
        <option value="">Tous</option>
        <option value="a">A</option>
      </select>
    </FormulaireFiltres>,
  );

  fireEvent.change(liste('jeu', rendu), { target: { value: '' } });

  expect(push).toHaveBeenCalledExactlyOnceWith('/demo', { scroll: false });
});

test('quand l’adresse change, les listes la suivent sans être remplacées', () => {
  const rendu = render(formulaire({ jeu: 'a', ville: '' }));
  const jeu = liste('jeu', rendu);

  rendu.rerender(formulaire({ jeu: 'b', ville: 'inconnue' }));

  expect(liste('jeu', rendu)).toBe(jeu);
  expect(jeu.value).toBe('b');
  expect(liste('ville', rendu).value).toBe('');
});

test('un rendu aux mêmes valeurs ne défait pas le choix en cours', () => {
  const rendu = render(formulaire({ jeu: 'a' }));
  const jeu = liste('jeu', rendu);
  jeu.value = 'b';

  rendu.rerender(formulaire({ jeu: 'a' }));

  expect(jeu.value).toBe('b');
});

test('une liste sans valeur appliquée revient à « tous »', () => {
  const seule = (valeurs: Record<string, string>) => (
    <FormulaireFiltres action="/demo" valeurs={valeurs} aide="Aussitôt." idAide="aide">
      <select name="jeu" aria-label="jeu" defaultValue="a">
        <option value="">Tous</option>
        <option value="a">A</option>
      </select>
    </FormulaireFiltres>
  );
  const rendu = render(seule({ jeu: 'a' }));
  const jeu = liste('jeu', rendu);

  rendu.rerender(seule({}));

  expect(liste('jeu', rendu)).toBe(jeu);
  expect(jeu.value).toBe('');
});

test('l’aide n’est annoncée qu’une fois la page reprise : elle serait fausse sans JavaScript', () => {
  expect(renderToStaticMarkup(formulaire({ jeu: '' }))).not.toContain('Aussitôt.');

  const rendu = render(formulaire({ jeu: '' }));

  expect(rendu.getByText('Aussitôt.').id).toBe('aide');
});

test('une fois la page reprise, le formulaire le dit : « Appliquer » s’efface', () => {
  expect(renderToStaticMarkup(formulaire({ jeu: '' }))).not.toContain('data-monte');

  const rendu = render(formulaire({ jeu: '' }));

  expect(rendu.container.querySelector('form')!.hasAttribute('data-monte')).toBe(true);
});
