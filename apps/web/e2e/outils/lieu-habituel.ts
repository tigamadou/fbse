import { type APIRequestContext, expect } from '@playwright/test';

/**
 * Nom, téléphone et e-mail du responsable du lieu habituel d'une communauté, lus dans l'API : aucune page de communauté
 * ne doit les porter. La fiche du lieu sert de témoin : elle les montre sous ces mêmes formes.
 */
export async function responsableDuLieuHabituel(request: APIRequestContext, communaute: string): Promise<string[]> {
  const { lieu } = await (await request.get(`/api/v1/communautes/${communaute}`)).json();
  const { responsable } = await (await request.get(`/api/v1/lieux/${lieu.slug}`)).json();
  const { nom, telephone, courriel } = responsable;
  const prives: string[] = [nom, telephone, courriel];
  const page = await (await request.get(`/lieux/${lieu.slug}`)).text();
  for (const prive of prives) {
    expect(prive).toBeTruthy();
    expect(page).toContain(prive);
  }

  return [...prives, telephone.replaceAll(' ', '')];
}
