import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import Planche, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });
const rendre = async (langue = 'fr') => renderToStaticMarkup(await Planche({ params: params(langue) }));
const compter = (html: string, motif: RegExp) => html.match(motif)?.length ?? 0;

beforeEach(() => {
  vi.stubEnv('SITE_URL', 'https://fbse.bj');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('05 · boutons, chips, badges', () => {
  test('rend la section des boutons avec trois variantes et un désactivé par variante', async () => {
    const html = await rendre();

    expect(compter(html, /<button /g)).toBe(12);
    expect(compter(html, /disabled=""/g)).toBe(3);
    for (const etat of ['repos', 'survol', 'focus', 'desactive']) {
      expect(compter(html, new RegExp(`data-etat="${etat}"`, 'g'))).toBe(3);
    }
    for (const variante of ['principal', 'secondaire', 'tertiaire']) {
      expect(compter(html, new RegExp(`c-button--${variante} c-button--44`, 'g'))).toBe(4);
    }
    for (const statut of ['À venir', 'Inscriptions ouvertes', 'En direct', 'Terminé', 'Annulé']) {
      expect(html).toContain(`${statut}</span>`);
    }
    expect(html).toContain('— variante dense, en liste');
  });

  test('chaque puce mène à la planche sans son filtre', async () => {
    const html = await rendre();

    expect(html).toContain('href="/demo/composants/planche?departement=littoral"');
    expect(html).toContain('href="/demo/composants/planche?jeu=tekken-8"');
    expect(html).toContain('href="/demo/composants/planche"');
  });
});

test('rend les textes de la planche en anglais', async () => {
  const html = await rendre('en');

  expect(html).toContain('05 · Buttons, chips, badges');
  expect(html).not.toContain('05 · Boutons, chips, badges');
  expect(html).toContain('href="/en/demo/composants/planche?jeu=tekken-8"');
});

test('ses métadonnées sont non indexées, canoniques sur /demo/composants/planche', async () => {
  expect(await generateMetadata({ params: params('fr') })).toMatchObject({
    title: 'Planche du design system',
    alternates: { canonical: 'https://fbse.bj/demo/composants/planche' },
    robots: { index: false, follow: false },
  });
});

test('une langue inconnue répond 404', async () => {
  const introuvable = { digest: 'NEXT_HTTP_ERROR_FALLBACK;404' };

  await expect(rendre('de')).rejects.toMatchObject(introuvable);
  await expect(generateMetadata({ params: params('de') })).rejects.toMatchObject(introuvable);
});
