import { expect, test } from '@playwright/test';

test.describe('téléchargements', () => {
  for (const [extension, type] of [
    ['svg', 'image/svg+xml; charset=utf-8'],
    ['png', 'image/png'],
  ] as const) {
    test(`le fichier ${extension} d’un lien publié`, async ({ request }) => {
      const reponse = await request.get(`/qr/d/otk3.${extension}`, { maxRedirects: 0 });

      expect(reponse.status()).toBe(200);
      expect(reponse.headers()['content-type']).toBe(type);
      expect(reponse.headers()['content-disposition']).toBe(`attachment; filename="fbse-d-otk3.${extension}"`);
    });
  }

  test('inconnu, non publié, mal formé ou supprimé : aucun fichier', async ({ request }) => {
    for (const [adresse, statut] of [
      ['/qr/d/inconnu.svg', 404],
      ['/qr/d/prive.svg', 404],
      ['/qr/d/prive.png', 404],
      ['/qr/d/otk3.gif', 404],
      ['/qr/d/retire.svg', 410],
      ['/qr/d/retire.png', 410],
    ] as const) {
      const reponse = await request.get(adresse, { maxRedirects: 0 });

      expect(reponse.status(), adresse).toBe(statut);
      expect(reponse.headers()['content-disposition'], adresse).toBeUndefined();
      expect(await reponse.text(), adresse).not.toContain('<svg');
    }
  });
});
