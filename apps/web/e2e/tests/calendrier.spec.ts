// Page du calendrier, avec les données de « make e2e-fixtures » (apps/api/apps/tournois/demo.py), datées par rapport au
// jour du chargement : aucun mois, jour ni nom en dur, tout est lu dans l'API.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

type Calendrier = {
  mois: string;
  precedent: string | null;
  suivant: string | null;
  aujourdhui: string;
  jours: { jour: string; tournois: string[] }[];
  tournois: Record<string, { nom: string; debut: string; fin: string }>;
  filtres: { jeux: { slug: string }[]; departements: { cle: string }[] };
};

const CHEMIN = '/calendrier';

const lire = async (request: APIRequestContext, requete = ''): Promise<Calendrier> =>
  (await request.get(`/api/v1/calendrier${requete}`)).json();
const joursDuMois = ({ mois, jours }: Calendrier) => jours.filter(({ jour }) => jour.startsWith(mois));
const nomsDe = ({ tournois }: Calendrier, slugs: string[]) => slugs.map((slug) => tournois[slug]!.nom);
const nombre = (c: Calendrier) => new Set(joursDuMois(c).flatMap(({ tournois }) => tournois)).size;
/** Les jours que l'agenda montre : ceux du mois qui ont un tournoi, à partir d'aujourd'hui dans le mois en cours. */
const joursAgenda = (c: Calendrier) =>
  joursDuMois(c).filter(
    ({ jour, tournois }) => tournois.length > 0 && (!c.aujourdhui.startsWith(c.mois) || jour >= c.aujourdhui),
  );
const titreMois = (mois: string, langue: 'fr' | 'en' = 'fr') => {
  const texte = new Intl.DateTimeFormat(langue === 'fr' ? 'fr-FR' : 'en-GB', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${mois}-01T00:00:00Z`));
  return texte.charAt(0).toUpperCase() + texte.slice(1);
};

const largeur = (page: Page) => page.viewportSize()!.width;
const large = (page: Page) => largeur(page) >= 1024;
const parametres = (page: Page) => Object.fromEntries(new URL(page.url()).searchParams);
const debordement = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const titre = (page: Page) => page.locator('.p-calendrier__titre-mois');
const nav = (page: Page) => page.locator('.p-calendrier__mois');
const liste = (page: Page, nom: string) => page.locator(`.p-calendrier__liste[name="${nom}"]`);
const caseDu = (page: Page, jour: string) => page.locator(`.c-calendar td:has(time[datetime="${jour}"])`);
const robots = (page: Page) => page.locator('meta[name="robots"][content*="noindex"]');
/** Un clic pendant que React reprend la page se perd : les filtres disent quand c'est fait. */
const attendreReprise = (page: Page) => expect(page.locator('.p-calendrier__filtres form[data-monte]')).toBeAttached();

/** Le mois le plus chargé, trouvé en suivant les voisins du mois en cours. */
async function moisCharge(request: APIRequestContext): Promise<Calendrier> {
  const courant = await lire(request);
  let meilleur = courant;
  for (const sens of ['precedent', 'suivant'] as const) {
    for (let c = courant; c[sens];) {
      c = await lire(request, `?mois=${c[sens]}`);
      if (nombre(c) > nombre(meilleur)) meilleur = c;
    }
  }
  return meilleur;
}

/** L'agenda sous 1024 px, la grille au-delà : ce que la page montre du mois. */
async function verifierMois(page: Page, c: Calendrier): Promise<void> {
  if (large(page)) {
    await expect(page.locator('.c-agenda')).toBeHidden();
    await expect(page.getByRole('table')).toBeVisible();
    // Toute la grille lue d'un coup : une attente par case dépasserait le délai du test sur une machine chargée
    const cases = () =>
      page.locator('.c-calendar td').evaluateAll((tds) =>
        tds.map((td) => ({
          jour: td.querySelector('time')?.dateTime,
          noms: Array.from(td.querySelectorAll('.c-calendar__nom'), (nom) => nom.textContent),
          annonce: /(\d+|aucun)\stournois?/.exec(td.querySelector('.c-calendar__numero')?.textContent ?? '')?.[1],
        })),
      );
    await expect.poll(cases).toEqual(
      c.jours.map(({ jour, tournois }) => ({
        jour,
        noms: nomsDe(c, tournois).slice(0, 3),
        annonce: tournois.length === 0 ? 'aucun' : String(tournois.length),
      })),
    );
    return;
  }
  await expect(page.getByRole('table')).toHaveCount(0);
  const jours = joursAgenda(c);
  await expect(page.locator('.c-agenda > li')).toHaveCount(jours.length);
  await expect(page.locator('.c-agenda__nom')).toHaveText(jours.flatMap(({ tournois }) => nomsDe(c, tournois)));
}

for (const { prefixe, langue } of [
  { prefixe: '', langue: 'fr' },
  { prefixe: '/en', langue: 'en' },
] as const) {
  test(`${prefixe}${CHEMIN} : le mois en cours, accessible, sans débordement`, async ({ page, request }, info) => {
    const c = await lire(request, `?langue=${langue}`);
    const reponse = await page.goto(`${prefixe}${CHEMIN}`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(titre(page)).toHaveText(titreMois(c.mois, langue));
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/calendrier-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });

  test(`${prefixe}${CHEMIN} : le mois le plus chargé, accessible, sans débordement`, async ({
    page,
    request,
  }, info) => {
    const { mois } = await moisCharge(request);
    await page.goto(`${prefixe}${CHEMIN}?mois=${mois}`);

    await expect(titre(page)).toHaveText(titreMois(mois, langue));
    await verifierAccessibilite(page);
    expect(await debordement(page)).toBe(0);
    await page.screenshot({
      path: `resultats/captures/calendrier-charge-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}

test('le mois le plus chargé : grille ou agenda, tournoi de plusieurs jours présent chaque jour', async ({
  page,
  request,
}) => {
  const c = await moisCharge(request);
  expect(Object.values(c.tournois).some(({ debut, fin }) => debut !== fin)).toBe(true);
  await page.goto(`${CHEMIN}?mois=${c.mois}`);

  await verifierMois(page, c);
  if (large(page)) {
    await expect(page.locator('.c-calendar thead th').first()).toContainText('lundi');
  }
});

test('le mois en cours : aucun jour passé dans l’agenda, la grille entière', async ({ page, request }) => {
  const c = await lire(request);
  await page.goto(CHEMIN);

  await verifierMois(page, c);
  if (large(page)) {
    await expect(caseDu(page, c.aujourdhui)).toHaveAttribute('aria-current', 'date');
  }
});

test('au clavier, un jour ouvre son panneau et s’écrit dans l’adresse', async ({ page, request }) => {
  test.skip(!large(page), 'la grille paraît à partir de 1024 px');
  const c = await moisCharge(request);
  const choisi = joursDuMois(c).findLast(({ tournois }) => tournois.length > 0)!;
  await page.goto(`${CHEMIN}?mois=${c.mois}`);
  const lien = caseDu(page, choisi.jour).locator('a.c-calendar__numero');
  await attendreHydratation(lien);
  await lien.focus();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(new RegExp(`mois=${c.mois}&jour=${Number(choisi.jour.slice(8))}$`));
  await expect(lien).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('.c-calendar-day__nom')).toHaveText(nomsDe(c, choisi.tournois));
  await expect(page.locator('.c-calendar-day__jour')).toContainText(String(Number(choisi.jour.slice(8))));
  await expect(lien).toBeFocused();
});

test('l’intitulé d’un jour de l’agenda reste en haut pendant le défilement', async ({ page, request }) => {
  test.skip(large(page), 'l’agenda paraît sous 1024 px');
  const c = await moisCharge(request);
  await page.goto(`${CHEMIN}?mois=${c.mois}`);
  // Le jour le plus chargé : son groupe dépasse la hauteur de l'intitulé
  const jours = joursAgenda(c);
  const rang = jours.reduce((max, j, i) => (j.tournois.length > jours[max]!.tournois.length ? i : max), 0);
  const groupe = page.locator('.c-agenda > li').nth(rang);
  await groupe.evaluate((li) => window.scrollBy(0, li.getBoundingClientRect().top + li.clientHeight / 2 - 18));

  expect((await groupe.locator('h2').boundingBox())!.y).toBeCloseTo(0, 0);
});

for (const [sens, nom] of [
  ['suivant', 'Mois suivant'],
  ['precedent', 'Mois précédent'],
] as const) {
  test(`« ${nom} » jusqu’à la borne, puis « Aujourd’hui »`, async ({ page, request }) => {
    const courant = await lire(request);
    await page.goto(CHEMIN);
    await attendreReprise(page);

    let c = courant;
    while (c[sens]) {
      c = await lire(request, `?mois=${c[sens]}`);
      await nav(page).getByRole('link', { name: nom }).click();
      await expect(titre(page)).toHaveText(titreMois(c.mois));
    }
    const borne = nav(page).getByRole('link', { name: nom });
    await expect(borne).toHaveAttribute('aria-disabled', 'true');
    await expect(borne).not.toHaveAttribute('href');
    await nav(page).getByRole('link', { name: 'Aujourd’hui' }).click();
    await expect(titre(page)).toHaveText(titreMois(courant.mois));
    expect(parametres(page)).toEqual({});
  });
}

test('les liens des mois ont des zones tactiles de 44 px', async ({ page }) => {
  await page.goto(CHEMIN);

  expect(await zonesTropPetites(await nav(page).locator('a[href]').all())).toEqual([]);
});

/** Un jeu puis un département qui gardent au moins un tournoi au mois le plus chargé. */
async function filtresGarnis(request: APIRequestContext) {
  const charge = await moisCharge(request);
  const adresse = `?mois=${charge.mois}`;
  let jeu = '';
  for (const { slug } of charge.filtres.jeux) {
    if (nombre(await lire(request, `${adresse}&jeu=${slug}`)) > 0) {
      jeu = slug;
      break;
    }
  }
  expect(jeu).not.toBe('');
  let departement = '';
  for (const cle of ['en-ligne', ...charge.filtres.departements.map((d) => d.cle)]) {
    if (nombre(await lire(request, `${adresse}&jeu=${jeu}&departement=${cle}`)) > 0) {
      departement = cle;
      break;
    }
  }
  expect(departement).not.toBe('');
  return { charge, adresse, jeu, departement };
}

test('les filtres jeu puis département se choisissent et s’écrivent dans l’adresse', async ({ page, request }) => {
  const { charge, adresse, jeu, departement } = await filtresGarnis(request);
  await page.goto(`${CHEMIN}${adresse}`);
  await attendreHydratation(liste(page, 'jeu'));
  expect(await zonesTropPetites([liste(page, 'jeu'), liste(page, 'departement')])).toEqual([]);

  await liste(page, 'jeu').selectOption(jeu);
  await expect(page).toHaveURL(new RegExp(`jeu=${jeu}`));
  await liste(page, 'departement').selectOption(departement);
  await expect(page).toHaveURL(new RegExp(`departement=${departement}`));
  expect(parametres(page)).toEqual({ mois: charge.mois, jeu, departement });
  const filtre = await lire(request, `${adresse}&jeu=${jeu}&departement=${departement}`);
  await verifierMois(page, filtre);
});

test('les filtres sont gardés au jour cliqué et au mois suivant', async ({ page, request }) => {
  const { charge, adresse, jeu, departement } = await filtresGarnis(request);
  const filtre = await lire(request, `${adresse}&jeu=${jeu}&departement=${departement}`);
  await page.goto(`${CHEMIN}${adresse}&jeu=${jeu}&departement=${departement}`);
  await attendreReprise(page);

  if (large(page)) {
    const jour = joursDuMois(filtre).find(({ tournois }) => tournois.length > 0)!.jour;
    await caseDu(page, jour).locator('a.c-calendar__numero').click();
    await expect(page).toHaveURL(/jour=/);
    expect(parametres(page)).toEqual({ mois: charge.mois, jour: String(Number(jour.slice(8))), jeu, departement });
  }
  const sens = filtre.suivant ? 'Mois suivant' : 'Mois précédent';
  const voisin = (filtre.suivant ?? filtre.precedent)!;
  await nav(page).getByRole('link', { name: sens }).click();
  await expect(titre(page)).toHaveText(titreMois(voisin));
  expect(parametres(page)).toEqual({ mois: voisin, jeu, departement });
  await expect(liste(page, 'jeu')).toHaveValue(jeu);
  await expect(liste(page, 'departement')).toHaveValue(departement);
});

test('des filtres sans tournoi : un message, et « Effacer les filtres » garde le mois', async ({ page, request }) => {
  const charge = await moisCharge(request);
  let requete = '';
  recherche: for (const { slug } of charge.filtres.jeux) {
    for (const { cle } of charge.filtres.departements) {
      const essai = `?mois=${charge.mois}&jeu=${slug}&departement=${cle}`;
      if (nombre(await lire(request, essai)) === 0) {
        requete = essai;
        break recherche;
      }
    }
  }
  expect(requete).not.toBe('');
  await page.goto(`${CHEMIN}${requete}`);

  if (large(page)) {
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.locator('.c-calendar__entree')).toHaveCount(
      // Les jours voisins gardent leurs tournois
      (await lire(request, requete)).jours.reduce((total, { tournois }) => total + Math.min(tournois.length, 3), 0),
    );
    return;
  }
  await expect(page.locator('.c-empty-state__titre')).toHaveText('Aucun tournoi avec ces filtres');
  await verifierAccessibilite(page);
  await attendreReprise(page);
  await page.getByRole('link', { name: 'Effacer les filtres' }).click();
  await expect(page).toHaveURL(new RegExp(`\\?mois=${charge.mois}$`));
});

test('un mois lointain est vide et hors index', async ({ page, request }) => {
  const { aujourdhui } = await lire(request);
  const lointain = `${Number(aujourdhui.slice(0, 4)) + 5}-01`;

  expect((await page.goto(`${CHEMIN}?mois=${lointain}`))?.status()).toBe(200);
  await expect(titre(page)).toHaveText(titreMois(lointain));
  await expect(robots(page)).toHaveCount(1);
  await expect(page.locator('.c-calendar__entree')).toHaveCount(0);
  if (!large(page)) {
    await expect(page.locator('.c-empty-state__titre')).toHaveText('Aucun tournoi ce mois-ci');
  }
  expect(await debordement(page)).toBe(0);
});

test('des valeurs hostiles : 200, le mois en cours, aucune erreur', async ({ page, request }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (erreur) => erreurs.push(erreur.message));
  page.on('console', (message) => {
    if (message.type() === 'error') erreurs.push(message.text());
  });
  const { mois } = await lire(request);

  for (const requete of ['?mois=abc&jour=99&jeu=..', '?jour=31&departement=%00', '?mois=%3Cscript%3E&jeu=zz']) {
    expect((await page.goto(`${CHEMIN}${requete}`))?.status(), requete).toBe(200);
    await expect(titre(page), requete).toHaveText(titreMois(mois));
    await expect(page.locator('.c-calendar-day__jour'), requete).toHaveCount(1);
  }
  expect(erreurs).toEqual([]);
});

test('seuls les filtres retirent le mois en cours de l’index, et le jour ne s’écrit pas', async ({ page }) => {
  for (const requete of ['', '?jour=1']) {
    await page.goto(`${CHEMIN}${requete}`);
    await expect(robots(page), requete).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]'), requete).toHaveAttribute('href', /\/calendrier$/);
  }
  await page.goto(`${CHEMIN}?departement=en-ligne`);
  await expect(robots(page)).toHaveCount(1);
});

test('les tournois du mois mènent à leurs pages, et « Organiser un tournoi » au contact', async ({ page, request }) => {
  const c = await moisCharge(request);
  await page.goto(`${CHEMIN}?mois=${c.mois}`);
  const fiches = await page
    .locator('main a[href^="/tournois/"]')
    .evaluateAll((liens) => [...new Set(liens.map((a) => a.getAttribute('href')!))]);
  expect(fiches.length).toBeGreaterThan(0);
  for (const href of fiches) {
    expect(Object.keys(c.tournois), href).toContain(href.slice('/tournois/'.length));
    expect((await request.get(href, { maxRedirects: 0 })).status(), href).toBe(200);
  }

  const lien = page.locator('main').getByRole('link', { name: 'Organiser un tournoi' });
  await page.goto(CHEMIN);
  await expect(lien).toHaveCount(1);
  expect(await zonesTropPetites([lien])).toEqual([]);
  await attendreReprise(page);
  await lien.click();

  await expect(page).toHaveURL(/\/contact\?objet=tournoi$/);
  await expect(page.locator('select[name="objet"]')).toHaveValue('tournoi');
});

test.describe('à un autre fuseau que le Bénin', () => {
  test.use({ timezoneId: 'Pacific/Kiritimati' });

  test('même mois et même « aujourd’hui »', async ({ page, request }) => {
    const c = await lire(request);
    await page.goto(CHEMIN);

    await expect(titre(page)).toHaveText(titreMois(c.mois));
    await verifierMois(page, c);
    if (large(page)) {
      await expect(caseDu(page, c.aujourdhui)).toHaveAttribute('aria-current', 'date');
    }
  });
});

test('un nom de tournoi très long ne fait pas déborder la page', async ({ page, request }) => {
  const c = await moisCharge(request);
  await page.goto(`${CHEMIN}?mois=${c.mois}`);
  const noms = page.locator(large(page) ? '.c-calendar__nom, .c-calendar-day__nom' : '.c-agenda__nom, .c-agenda__lieu');
  await attendreHydratation(liste(page, 'jeu'));
  await noms.evaluateAll((elements) => elements.forEach((element) => (element.textContent = 'W'.repeat(120))));

  expect(await noms.count()).toBeGreaterThan(0);
  expect(await debordement(page)).toBe(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('mois suivant, jour, puis filtre et « Appliquer »', async ({ page, request }) => {
    const courant = await lire(request);
    const suivant = await lire(request, `?mois=${courant.suivant}`);
    await page.goto(CHEMIN);
    await nav(page).getByRole('link', { name: 'Mois suivant' }).click();
    await expect(titre(page)).toHaveText(titreMois(suivant.mois));

    if (large(page)) {
      const jour = joursDuMois(suivant).find(({ tournois }) => tournois.length > 0)!;
      await caseDu(page, jour.jour).locator('a.c-calendar__numero').click();
      await expect(page).toHaveURL(/jour=/);
      await expect(page.locator('.c-calendar-day__nom')).toHaveText(nomsDe(suivant, jour.tournois));
    }
    await liste(page, 'departement').selectOption('en-ligne');
    await page.getByRole('button', { name: 'Appliquer' }).click();

    await expect(page).toHaveURL(/departement=en-ligne/);
    expect(parametres(page)).toEqual({ mois: suivant.mois, jeu: '', departement: 'en-ligne' });
    await expect(titre(page)).toHaveText(titreMois(suivant.mois));
    await verifierMois(page, await lire(request, `?mois=${suivant.mois}&departement=en-ligne`));
  });
});
