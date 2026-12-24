import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { Accordion } from './Accordion';

const ELEMENTS = [
  { question: 'Première ?', reponse: 'Une.' },
  { question: 'Deuxième ?', reponse: 'Deux.', lang: 'fr' as const },
  // Rien n'interdit deux questions de même intitulé
  { question: 'Première ?', reponse: 'Trois.' },
];

const rendre = (elements = ELEMENTS) => renderToStaticMarkup(<Accordion nom="faq" elements={elements} />);
const ouvertures = () => rendre().match(/<details[^>]*>/g)!;

test('ne rend rien sans élément', () => {
  expect(rendre([])).toBe('');
});

test('ouvre la première question seulement', () => {
  expect(ouvertures().map((balise) => balise.includes(' open=""'))).toEqual([true, false, false]);
});

test('partage le même name entre les éléments', () => {
  expect(ouvertures().map((balise) => balise.includes(' name="faq"'))).toEqual([true, true, true]);
});

test('met la question en résumé et la réponse en paragraphe', () => {
  expect(rendre()).toContain('<span class="c-accordion__question">Première ?</span></summary>');
  expect(rendre()).toContain('<p class="c-accordion__reponse">Une.</p>');
});

test("pose lang sur l'élément non traduit", () => {
  expect(ouvertures().map((balise) => balise.includes(' lang="fr"'))).toEqual([false, true, false]);
});
