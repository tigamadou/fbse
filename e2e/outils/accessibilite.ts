import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Échoue si axe trouve un écart aux règles WCAG 2.1, niveaux A et AA. */
export async function verifierAccessibilite(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ id, cibles: nodes.map((n) => n.target.join(' ')) }))).toEqual([]);
}
