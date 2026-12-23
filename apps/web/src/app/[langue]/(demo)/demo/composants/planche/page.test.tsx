import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import Planche, { generateMetadata } from './page';

const params = (langue: string) => Promise.resolve({ langue });
const rendre = async (langue = 'fr', recherche: Record<string, string> = {}) =>
  renderToStaticMarkup(await Planche({ params: params(langue), searchParams: Promise.resolve(recherche) }));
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
      expect(compter(html, new RegExp(`<button [^>]*c-button--${variante} c-button--44`, 'g'))).toBe(4);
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

describe('06 · cartes et lignes', () => {
  test('montre les trois cartes, les deux matchs et le podium', async () => {
    const html = await rendre();

    for (const texte of ['Cotonou Titans', 'Coupe du Bénin EA FC 27', 'Sèna', 'Gbèto', 'Zangbéto', 'Ayaba']) {
      expect(html).toContain(texte);
    }
    expect(compter(html, /class="c-card /g)).toBe(3);
    expect(compter(html, /href="\/demo\/composants\/c-card"/g)).toBe(3);
    expect(compter(html, /class="c-match-row"/g)).toBe(2);
    expect(html).toContain('class="c-podium"');
    expect(html).toContain('96 / 128 inscrits');
    expect(html).not.toMatch(/<progress|role="progressbar"/);
    expect(compter(html, /Vainqueur : Kpakpato/g)).toBe(1);
  });
});

describe('07 · filtres, tableau, pagination', () => {
  const lignes = (html: string) => html.match(/<tr class="c-table__ligne">.*?<\/tr>/g) ?? [];

  test('montre le tableau trié par joueur et sa pagination, sans recherche ni export', async () => {
    const html = await rendre();

    expect(lignes(html)).toHaveLength(5);
    ['Ayaba', 'Kpakpato', 'Mawuena', 'Sèna', 'Zangbéto'].forEach((nom, rang) => {
      expect(lignes(html)[rang]).toContain(nom);
    });
    expect(compter(html, /aria-sort="/g)).toBe(1);
    expect(html).toContain('aria-sort="ascending"');
    expect(html.replace(/\s/g, ' ')).toContain('1–5 sur 4 812 joueurs');
    expect(html).toContain('href="/demo/composants/planche?page=963"');
    expect(html).not.toMatch(/<input|<select|CSV/);
  });

  test('range les lignes selon le tri lu dans l’adresse', async () => {
    const html = await rendre('fr', { tri: 'points', sens: 'desc' });

    expect(lignes(html)[0]).toContain('Zangbéto');
    expect(lignes(html)[4]).toContain('Sèna');
    expect(html).toContain('aria-sort="descending"');
  });

  test('range aussi les lignes par nombre de tournois', async () => {
    const html = await rendre('fr', { tri: 'tournois', sens: 'asc' });

    expect(lignes(html)[0]).toContain('Mawuena');
    expect(lignes(html)[4]).toContain('Kpakpato');
  });
});

describe('08 · états', () => {
  test('montre le chargement, le vide et l’erreur', async () => {
    const html = await rendre();

    expect(compter(html, /aria-busy="true"/g)).toBe(1);
    expect(compter(html, /class="c-skeleton__element"/g)).toBe(4);
    expect(html).toContain('Aucun tournoi ne correspond</h3>');
    expect(html).toContain('Le classement n’a pas pu être chargé</h3>');
    expect(html).toMatch(/href="\/demo\/composants\/planche" class="c-button[^"]*">Effacer les filtres</);
    expect(html).toMatch(/href="\/demo\/composants\/planche" class="c-button[^"]*">Réessayer</);
  });
});

describe('09 · règles du QR', () => {
  test('le QR porte l’adresse de démonstration du site', async () => {
    const html = await rendre();

    expect(html).toContain('role="img" aria-label="QR code vers fbse.bj/d/otk3"');
    expect(html).toContain('>fbse.bj/d/otk3</p>');
    expect(compter(html, /class="p-planche__regle"/g)).toBe(8);
    expect(compter(html, /class="p-planche__taille"/g)).toBe(4);
  });

  test('les contours suivent la zone de silence du QR dessiné', async () => {
    const html = await rendre();
    const cote = Number(/viewBox="-4 -4 (\d+)/.exec(html)![1]);

    expect(html).toContain(`--p-planche-silence:${400 / cote}%`);
  });
});
