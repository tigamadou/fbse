import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { expect, test } from 'vitest';
import { listerComposants } from './lister';

test('liste les dossiers qui ont une page, triés ; ignore les fichiers et les dossiers vides', async () => {
  const dossier = mkdtempSync(path.join(tmpdir(), 'demo-'));
  for (const nom of ['c-table', 'c-button', 'c-vide']) mkdirSync(path.join(dossier, nom));
  for (const fichier of ['c-table/page.tsx', 'c-button/page.tsx', 'page.tsx']) {
    writeFileSync(path.join(dossier, fichier), '');
  }

  expect(await listerComposants(dossier)).toEqual(['c-button', 'c-table']);
  rmSync(dossier, { recursive: true });
});
