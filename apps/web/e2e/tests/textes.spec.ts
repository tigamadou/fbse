// Page des textes officiels, avec les données de « make e2e-fixtures ».
import { readFile } from 'node:fs/promises';
import { type APIRequestContext, expect, test } from '@playwright/test';

// Type local : le conteneur e2e ne voit pas src/
type Textes = {
  total: number;
  familles: { cle: string; total: number }[];
  documents: { famille: string; titre: string; format: 'PDF' | 'XLSX'; taille: number; adresse: string }[];
};

async function documents(request: APIRequestContext, requete = ''): Promise<Textes> {
  const reponse = await request.get(`/api/v1/federation/textes${requete}`);
  expect(reponse.status()).toBe(200);
  return reponse.json();
}

const premier = async (request: APIRequestContext, format: 'PDF' | 'XLSX') =>
  (await documents(request)).documents.find((document) => document.format === format)!;

test('le stockage force le téléchargement sous un nom lisible', async ({ request }) => {
  for (const format of ['PDF', 'XLSX'] as const) {
    const { adresse, taille } = await premier(request, format);
    expect(adresse).toMatch(/^\/media\//);

    const reponse = await request.get(adresse);

    expect(reponse.status()).toBe(200);
    const entetes = reponse.headers();
    expect(entetes['content-disposition']).toMatch(/^attachment; filename="?fbse-[a-z0-9-]+\.(pdf|xlsx)"?/);
    expect(entetes['content-security-policy']).toContain('sandbox');
    expect(entetes['x-content-type-options']).toBe('nosniff');
    const corps = await reponse.body();
    expect(corps.length).toBe(taille);
    expect(corps.toString('latin1').startsWith(format === 'PDF' ? '%PDF-' : 'PK')).toBe(true);
    if (format === 'PDF') expect(entetes['content-type']).toBe('application/pdf');
  }
});

test('le navigateur télécharge sans attribut download', async ({ page, request }) => {
  const { adresse } = await premier(request, 'PDF');
  await page.goto('/');

  const [telechargement] = await Promise.all([
    page.waitForEvent('download'),
    page.evaluate((a) => location.assign(a), adresse),
  ]);

  expect(telechargement.suggestedFilename()).toMatch(/^fbse-[a-z0-9-]+\.pdf$/);
  expect(new URL(page.url()).pathname).toBe('/');
  expect((await readFile(await telechargement.path())).toString('latin1').startsWith('%PDF-')).toBe(true);
});
