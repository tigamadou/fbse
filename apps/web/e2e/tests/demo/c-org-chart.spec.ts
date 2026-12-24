import { expect, type Locator, type Page, test } from '@playwright/test';
import { verifierDemo } from '../../outils/demo';

const ADRESSE = '/demo/composants/c-org-chart';

const complet = (page: Page) => page.locator('.c-org-chart').first();
const branches = (page: Page) => complet(page).locator('.c-org-chart__branches > li');
const positions = (cibles: Locator) =>
  cibles.evaluateAll((tous) =>
    tous.map((e) => {
      const { x, y } = e.getBoundingClientRect();
      return { x: Math.round(x), y: Math.round(y) };
    }),
  );

test('conforme en FR et EN', async ({ page }, info) => {
  await verifierDemo(page, info, 'c-org-chart');
});

test('les branches sont sur deux colonnes sous 1024, sur une ligne au-delà', async ({ page }) => {
  await page.goto(ADRESSE);
  const boites = await positions(branches(page));

  expect(boites).toHaveLength(4);
  if (page.viewportSize()!.width < 1024) {
    expect(new Set(boites.map((b) => b.x)).size).toBe(2);
    expect(new Set(boites.map((b) => b.y)).size).toBe(2);
  } else {
    expect(new Set(boites.map((b) => b.x)).size).toBe(4);
    expect(new Set(boites.map((b) => b.y)).size).toBe(1);
  }
});

test('au-delà de quatre branches, quatre colonnes au plus à partir de 1024', async ({ page }) => {
  await page.goto(ADRESSE);
  const grille = page.locator('.c-org-chart__branches--grille > li');
  const boites = await positions(grille);

  expect(boites).toHaveLength(6);
  expect(new Set(boites.map((b) => b.x)).size).toBe(page.viewportSize()!.width < 1024 ? 2 : 4);
});

test('les traits relient les niveaux sans entrer dans l’arbre d’accessibilité', async ({ page }) => {
  await page.goto(ADRESSE);
  const trait = await complet(page)
    .locator('ul')
    .first()
    .evaluate((liste) => {
      const style = getComputedStyle(liste, '::before');
      return { contenu: style.content, largeur: style.width, hauteur: style.height };
    });

  expect(trait).toEqual({ contenu: '""', largeur: '1px', hauteur: page.viewportSize()!.width < 768 ? '12px' : '28px' });
  const instantane = await complet(page).ariaSnapshot();
  const roles = [...instantane.matchAll(/^\s*- '?([a-z]+)/gm)].map(([, role]) => role);
  expect(new Set(roles)).toEqual(new Set(['list', 'listitem', 'text']));
});

test('une branche seule reste centrée sous le trait', async ({ page }) => {
  await page.goto(ADRESSE);
  const sans = page.locator('.c-org-chart').nth(1);
  const branche = (await sans.locator('.c-org-chart__branches > li').boundingBox())!;
  const tout = (await sans.boundingBox())!;

  expect(Math.abs(branche.x + branche.width / 2 - (tout.x + tout.width / 2))).toBeLessThanOrEqual(1);
});
