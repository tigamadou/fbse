import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { FormulaireDemo } from './FormulaireDemo';
import DemoFormulaire, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });

/** Propriétés passées au composant client : ce sont elles qui partent vers le navigateur. */
function proprietesEnvoyees(noeud: ReactNode): object | undefined {
  if (Array.isArray(noeud)) return noeud.map(proprietesEnvoyees).find(Boolean);
  if (!isValidElement<{ children?: ReactNode }>(noeud)) return undefined;
  return noeud.type === FormulaireDemo ? noeud.props : proprietesEnvoyees(noeud.props.children);
}

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

test.each([
  ['fr', 'Formulaire', 'Envoyer le message', 'Message envoyé'],
  ['en', 'Form', 'Send message', 'Message sent'],
])('la page rend le formulaire et ses états en %s', async (langue, titre, envoyer, succes) => {
  const html = renderToStaticMarkup(await DemoFormulaire({ params: params(langue) }));

  expect(html).toContain(`>${titre}</h1>`);
  expect(html).toContain(envoyer);
  expect(html).toContain(succes);
  expect(html).toContain(`name="langue" value="${langue}"`);
  for (const nom of [
    'sujet',
    'nom',
    'email',
    'telephone',
    'participants',
    'date',
    'motDePasse',
    'mode',
    'message',
    'piece',
    'alertes',
    'consentement',
  ]) {
    expect(html).toContain(`name="${nom}"`);
  }
  expect(html).toContain('c-form__resume');
  expect(html).toContain('c-form__succes');
  // Les exemples ne prennent pas le focus, et n'ont pas d'identifiant commun avec le formulaire
  expect(html.toLowerCase()).not.toContain('autofocus');
  const identifiants = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  expect(identifiants).toEqual([...new Set(identifiants)]);
  // L'interrupteur est allumé par défaut
  expect(html).toMatch(/<input [^>]*id="champ-alertes"[^>]*checked=""/);
});

test('seuls les textes que le formulaire affiche partent vers le navigateur', async () => {
  const { textes } = proprietesEnvoyees(await DemoFormulaire({ params: params('fr') })) as {
    textes: { demo: { form: object } };
  };

  expect(Object.keys(textes).sort()).toEqual(['champ', 'demo', 'formulaire']);
  expect(Object.keys(textes.demo)).toEqual(['form']);
  expect(Object.keys(textes.demo.form).sort()).toEqual(['aides', 'invite', 'libelles', 'options']);
});

test('l’adresse e-mail est limitée à 254 caractères dès la saisie', async () => {
  const html = renderToStaticMarkup(await DemoFormulaire({ params: params('fr') }));

  expect(html).toMatch(/<input [^>]*id="champ-email"[^>]*maxLength="254"/);
});

test('ses métadonnées sont non indexées, canoniques sur /demo/composants/c-form', async () => {
  expect(await generateMetadata({ params: params('en') })).toMatchObject({
    title: 'Form',
    alternates: { canonical: 'https://fbse.bj/en/demo/composants/c-form' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(DemoFormulaire({ params: params('de') })).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
