// Traversées des tournois vers le reste du site, avec les données de « make e2e-fixtures ». Le détail de chaque page est
// dans son fichier, avec son accessibilité et son débordement aux cinq largeurs. Slugs et dates sont lus par l'API.
// Chaque traversée se joue une fois par langue, sans JavaScript : en français en mobile, en anglais en grand écran.
import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { attendreHydratation } from '../outils/hydratation';

type Ligne = { slug: string; nom: string; statut: string };
type Annuaire = { total: number; par_page: number; tournois: Ligne[] };
type Fiche = Ligne & {
  categorie: string;
  debut: string;
  heure: string | null;
  inscrits: number;
  jeux: { slug: string; participants: 'joueurs' | 'teams' }[];
  lieu_accueil: { slug: string } | null;
  lien: { prefixe: string; code: string };
};
type Participants = { non_affiches: number; joueurs: { pseudo: string }[]; teams: { slug: string; nom: string }[] };
type Calendrier = {
  mois: string;
  suivant: string | null;
  aujourdhui: string;
  jours: { jour: string; tournois: string[] }[];
  tournois: Record<string, unknown>;
};

// Constantes de la démonstration : le brouillon (tournois/demo_liste.py) et ceux qu'aucune page ne doit nommer
// (joueurs/demo.py : MINEURS et MASQUES).
const BROUILLON = { slug: 'open-des-collines', nom: 'Open des Collines' };
const INTERDITS = ['Dossou_FC', 'Mini_Striker', 'Kiki229', 'Lys', 'Sans_Age', 'Masque_Demo', 'Vodounon'];
const fuites = (corps: string) =>
  INTERDITS.filter((nom) => new RegExp(`(?<![\\p{L}\\p{N}_])${nom}(?![\\p{L}\\p{N}_])`, 'u').test(corps));

const lire = async <T>(request: APIRequestContext, chemin: string): Promise<T> => {
  const reponse = await request.get(`/api/v1/${chemin}`);
  expect(reponse.status(), chemin).toBe(200);
  return reponse.json();
};

/** Les lignes de l'annuaire pour ce filtre, toutes pages lues. */
async function annuaire(request: APIRequestContext, requete = ''): Promise<Ligne[]> {
  const lignes: Ligne[] = [];
  for (let page = 1; ; page += 1) {
    const lue = await lire<Annuaire>(request, `tournois?${requete}&page=${page}`);
    lignes.push(...lue.tournois);
    if (page * lue.par_page >= lue.total) return lignes;
  }
}

/** La première fiche publiée qui répond au critère ; la démonstration doit l'avoir. */
async function trouver(request: APIRequestContext, critere: (f: Fiche) => boolean): Promise<Fiche> {
  for (const { slug } of [...(await annuaire(request)), ...(await annuaire(request, 'statut=termine'))]) {
    const fiche = await lire<Fiche>(request, `tournois/${slug}`);
    if (critere(fiche)) return fiche;
  }
  throw new Error('Cas de démonstration manquant');
}

/**
 * Le premier jour occupé que l'agenda mobile montre : à partir d'aujourd'hui dans le mois en cours, sinon au mois
 * suivant. Un jour passé y manque, et l'agenda peut alors être vide.
 */
async function prochainJourOccupe(request: APIRequestContext) {
  const courant = await lire<Calendrier>(request, 'calendrier');
  for (const { mois, jours } of [courant, await lire<Calendrier>(request, `calendrier?mois=${courant.suivant}`)]) {
    const occupe = jours.find(
      ({ jour, tournois }) => jour.startsWith(mois) && jour >= courant.aujourdhui && tournois.length > 0,
    );
    if (occupe) return { mois, ...occupe };
  }
  throw new Error('Aucun tournoi d’aujourd’hui à la fin du mois prochain');
}

const lignes = (page: Page) => page.locator('.c-tournament-directory__nom a');
const adresses = (page: Page, selecteur: string) =>
  page.locator(selecteur).evaluateAll((liens) => liens.map((a) => a.getAttribute('href')!));

/**
 * À lire la page sans attente (visible ou non, liste d'adresses), il la faut chargée : l'adresse change dès la réponse,
 * et avant ses feuilles de style les deux emplacements des puces de jeux sont visibles.
 */
async function arriver(page: Page, adresse: string | RegExp): Promise<void> {
  await expect(page).toHaveURL(adresse);
  await page.waitForLoadState();
}

/** Le lien de l'en-tête, rangé dans le menu sous 1280 px : un « popover », qui s'ouvre sans JavaScript. */
async function entete(page: Page, nom: string): Promise<void> {
  const banniere = page.getByRole('banner');
  if (page.viewportSize()!.width < 1280) await banniere.getByRole('button', { name: 'Menu' }).click();
  await banniere.getByRole('link', { name: nom, exact: true }).click();
}

for (const { prefixe, largeur, competitions, calendrier, agenda, inscription } of [
  {
    prefixe: '',
    largeur: '375',
    competitions: 'Compétitions',
    calendrier: 'Calendrier',
    agenda: 'Ajouter à mon agenda',
    inscription: { action: /^S[’']inscrire$/, etat: 'Inscriptions ouvertes' },
  },
  {
    prefixe: '/en',
    largeur: '1440',
    competitions: 'Competitions',
    calendrier: 'Calendar',
    agenda: 'Add to my calendar',
    inscription: { action: /^Register$/, etat: 'Registration open' },
  },
]) {
  const accueil = prefixe || '/';

  test.describe(`traversées sans JavaScript (${accueil})`, () => {
    test.use({ javaScriptEnabled: false });
    test.beforeEach(({}, info) => {
      test.skip(info.project.name !== largeur, 'Une largeur par langue');
    });

    test('de l’accueil à un tournoi, à ses participants, à un joueur et retour', async ({ page, request }) => {
      await page.goto(accueil);
      let choisi: Fiche | undefined;
      for (const href of await adresses(page, '.p-accueil__tournois a.c-card__lien')) {
        const fiche = await lire<Fiche>(request, `tournois/${href.split('/').pop()}`);
        if (fiche.inscrits > 0 && fiche.statut !== 'a-venir' && fiche.jeux[0]!.participants === 'joueurs') {
          choisi = fiche;
          break;
        }
      }
      expect(choisi, 'une carte de l’accueil en cours ou terminée, avec des joueurs inscrits').toBeDefined();
      const tournoi = `${prefixe}/tournois/${choisi!.slug}`;

      await page.locator(`.p-accueil__tournois a[href="${tournoi}"]`).click();
      await expect(page).toHaveURL(tournoi);
      await page.locator(`.c-tabs a[href="${tournoi}/participants"]`).click();
      await arriver(page, `${tournoi}/participants`);
      // Le premier joueur dont le bloc « Tournois » montre encore ce tournoi
      let joueur = '';
      for (const href of await adresses(page, `.c-participant-list a[href^="${prefixe}/joueurs/"]`)) {
        const profil = await lire<{ tournois: { derniers: Ligne[] } }>(request, `joueurs/${href.split('/').pop()}`);
        if (profil.tournois.derniers.some(({ slug }) => slug === choisi!.slug)) {
          joueur = href;
          break;
        }
      }
      expect(joueur).not.toBe('');
      await page.locator(`.c-participant-list a[href="${joueur}"]`).first().click();
      await expect(page).toHaveURL(joueur);
      await page.locator(`.p-joueur__tournois a[href="${tournoi}"]`).click();
      await expect(page).toHaveURL(tournoi);
      await expect(page.locator('h1')).toHaveCount(1);
    });

    test('trouver un tournoi : l’en-tête, un jeu, un département, puis la fiche', async ({ page, request }) => {
      const tous = await annuaire(request);
      const { jeux, departement } = await lire<{ jeux: { slug: string }[]; departement: { cle: string } }>(
        request,
        `tournois/${(await trouver(request, (f) => !!f.lieu_accueil && f.statut === 'a-venir')).slug}`,
      ).then((f) => f as unknown as { jeux: { slug: string }[]; departement: { cle: string } });
      expect(tous.length).toBeGreaterThan(0);

      await page.goto(accueil);
      await entete(page, competitions);
      await arriver(page, `${prefixe}/tournois`);
      await page.locator('.c-game-filter__lien:visible[href*="jeu=' + jeux[0]!.slug + '"]').click();
      await arriver(page, new RegExp(`jeu=${jeux[0]!.slug}`));
      // Sous 1024 px, les listes sont dans le volet « Filtres »
      const volet = page.locator('.c-directory-filters__bouton');
      if (await volet.isVisible()) await volet.click();
      await page.locator('select[name="departement"]').selectOption(departement.cle);
      await page.locator('.c-directory-filters__appliquer').click();
      await arriver(page, new RegExp(`departement=${departement.cle}`));

      const filtre = `jeu=${jeux[0]!.slug}&departement=${departement.cle}`;
      const attendus = await annuaire(request, `${filtre}&langue=${prefixe ? 'en' : 'fr'}`);
      expect(await adresses(page, '.c-tournament-directory__nom a')).toEqual(
        attendus.map(({ slug }) => `${prefixe}/tournois/${slug}`),
      );
      const premier = (await lignes(page).first().getAttribute('href'))!;
      await lignes(page).first().click();
      await expect(page).toHaveURL(premier);
      await expect(page.locator('h1')).toHaveText(attendus[0]!.nom);
    });

    test('de la liste au calendrier avec le même jeu, à un jour, puis à son tournoi', async ({ page, request }) => {
      const { mois, jour, tournois } = await prochainJourOccupe(request);
      const jeu = (await lire<Fiche>(request, `tournois/${tournois[0]}`)).jeux[0]!.slug;

      await page.goto(`${prefixe}/tournois?jeu=${jeu}`);
      await page.locator('.c-tournament-view-switch').getByRole('link', { name: calendrier }).click();
      await expect(page).toHaveURL(`${prefixe}/calendrier?jeu=${jeu}`);
      await page.goto(`${prefixe}/calendrier?mois=${mois}&jour=${Number(jour.slice(8))}&jeu=${jeu}`);
      // Le panneau du jour à partir de 1024 px, l'agenda en dessous
      const cadre = Number(largeur) >= 1024 ? '.c-calendar-day' : '.c-agenda';
      const adresse = `${prefixe}/tournois/${tournois[0]}`;
      await page.locator(`${cadre} a[href="${adresse}"]:visible`).first().click();
      await expect(page).toHaveURL(adresse);
      await expect(page.locator('h1')).toHaveCount(1);
    });

    test('chaque « Voir tout » d’un jeu, d’un lieu et d’une communauté filtre l’annuaire', async ({
      page,
      request,
    }) => {
      for (const [depart, classe, filtre] of [
        ['/jeux/tekken-8', 'p-jeu', 'jeu=tekken-8'],
        ['/lieux/cyber-akpakpa', 'p-lieu', 'lieu=cyber-akpakpa'],
        ['/communautes/tekken-cotonou', 'p-communaute', 'communaute=tekken-cotonou'],
      ]) {
        for (const statut of ['', '&statut=termine']) {
          const cible = `${prefixe}/tournois?${filtre}${statut}`;
          await page.goto(`${prefixe}${depart}`);
          await page.locator(`.${classe}__tout[href="${cible}"]`).click();
          await arriver(page, cible);

          const attendus = (await annuaire(request, `${filtre}${statut}`)).map((t) => `${prefixe}/tournois/${t.slug}`);
          expect(attendus.length, cible).toBeGreaterThan(0);
          const montres = await adresses(page, '.c-tournament-directory__nom a');
          expect(attendus, cible).toEqual(expect.arrayContaining(montres));
          expect(montres.length, cible).toBeGreaterThan(0);
          // Le filtre est montré par sa puce, qui l'efface seul
          const [nom] = filtre!.split('=');
          const puce = page.locator('.c-filter-chips__lien:has(.c-filter-chips__puce)');
          await expect(puce).toHaveCount(statut ? 2 : 1);
          await page.locator(`.c-filter-chips__lien:has(.c-filter-chips__puce):not([href*="${nom}="])`).click();
          await expect(page).not.toHaveURL(new RegExp(`[?&]${nom}=`));
        }
      }
    });

    test('article, tournoi, lieu ; puis team inscrite, team et tournoi joué', async ({ page, request }) => {
      await page.goto(`${prefixe}/actualites/la-selection-tekken-devoilee-pour-les-championnats-dafrique`);
      const lie = (await page.locator('a.p-article__tournoi').getAttribute('href'))!;
      await page.locator('a.p-article__tournoi').click();
      await expect(page).toHaveURL(lie);
      await expect(page.locator('h1')).toHaveCount(1);

      const accueilli = await trouver(request, (f) => !!f.lieu_accueil);
      const lieu = `${prefixe}/lieux/${accueilli.lieu_accueil!.slug}`;
      await page.goto(`${prefixe}/tournois/${accueilli.slug}`);
      await page.locator(`.c-tournament-header a[href="${lieu}"]`).click();
      await expect(page).toHaveURL(lieu);
      await page.locator('.p-lieu__tout').first().click();
      await expect(page).toHaveURL(new RegExp(`${prefixe}/tournois\\?lieu=`));

      const parEquipes = await trouver(
        request,
        (f) => f.inscrits > 0 && f.statut !== 'a-venir' && f.jeux[0]!.participants === 'teams',
      );
      await page.goto(`${prefixe}/tournois/${parEquipes.slug}/participants`);
      const team = (await adresses(page, `.c-participant-list a[href^="${prefixe}/teams/"]`))[0]!;
      await page.locator(`.c-participant-list a[href="${team}"]`).first().click();
      await arriver(page, team);
      const joue = (await adresses(page, '.p-team__tournois a.c-played-tournaments__nom'))[0]!;
      await page.locator(`.p-team__tournois a[href="${joue}"]`).click();
      await expect(page).toHaveURL(joue);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  });

  test(`agenda, partage, brouillon, annulé et inscription (${accueil})`, async ({ page, request }, info) => {
    test.skip(info.project.name !== largeur, 'Réponses du serveur : une largeur par langue');
    const avecHeure = await trouver(request, (f) => !!f.heure && f.statut !== 'termine');
    await page.goto(`${prefixe}/tournois/${avecHeure.slug}`);
    const fichier = await request.get((await page.getByRole('link', { name: agenda }).getAttribute('href'))!);
    expect(fichier.status()).toBe(200);
    expect(fichier.headers()['content-type']).toContain('text/calendar');
    // Le Bénin est à une heure de l'heure universelle, sans heure d'été
    const attendue = new Date(`${avecHeure.debut}T${avecHeure.heure!.padStart(5, '0')}:00+01:00`);
    expect(await fichier.text()).toContain(`DTSTART:${attendue.toISOString().replace(/[-:]|\.\d{3}/g, '')}`);

    const { prefixe: genre, code } = avecHeure.lien;
    await page.goto(`/${genre}/${code}`);
    await expect(page).toHaveURL(new RegExp(`/tournois/${avecHeure.slug}$`));
    expect((await request.get(`/qr/${genre}/${code}`)).status()).toBe(200);

    // Brouillon : ni à l'annuaire ni au calendrier, et aucune de ses adresses ne répond
    for (const suite of ['', '/participants']) {
      expect((await request.get(`${prefixe}/tournois/${BROUILLON.slug}${suite}`)).status(), suite).toBe(404);
    }
    expect((await request.get(`/api/v1/tournois/${BROUILLON.slug}/agenda.ics`)).status()).toBe(404);
    await page.goto(`${prefixe}/tournois?q=${encodeURIComponent(BROUILLON.nom)}`);
    // La recherche a répondu : son état vide la nomme, une panne n'en a pas
    await expect(page.locator('.c-empty-state__titre')).toContainText(BROUILLON.nom);
    await expect(lignes(page)).toHaveCount(0);

    // Annulé : hors de la liste et du calendrier, montré à qui le demande, sa page gardée
    const annule = (await annuaire(request, 'statut=annule'))[0]!;
    expect((await annuaire(request)).map(({ slug }) => slug)).not.toContain(annule.slug);
    const { debut, nom } = await lire<Fiche>(request, `tournois/${annule.slug}?langue=${prefixe ? 'en' : 'fr'}`);
    // Le brouillon commence dix jours après l'annulé : dans le même mois ou au suivant
    const deLAnnule = await lire<Calendrier>(request, `calendrier?mois=${debut.slice(0, 7)}`);
    expect(deLAnnule.suivant).not.toBeNull();
    const suivant = await lire<Calendrier>(request, `calendrier?mois=${deLAnnule.suivant}`);
    for (const { mois, tournois } of [deLAnnule, suivant]) {
      expect(Object.keys(tournois).length, mois).toBeGreaterThan(0);
      expect(Object.keys(tournois), mois).not.toContain(annule.slug);
      expect(Object.keys(tournois), mois).not.toContain(BROUILLON.slug);
    }
    await page.goto(`${prefixe}/tournois?statut=annule`);
    // Un clic pendant que React reprend la page se perd
    await attendreHydratation(page.locator('main'));
    await page.locator(`.c-tournament-directory__nom a[href="${prefixe}/tournois/${annule.slug}"]`).click();
    await expect(page).toHaveURL(`${prefixe}/tournois/${annule.slug}`);
    await expect(page.locator('h1')).toHaveText(nom);
    await expect(page.getByRole('link', { name: agenda })).toHaveCount(0);

    // Chaque absence est précédée d'un contenu propre à la page : ni une 404 ni une panne ne la satisfont
    const { mois } = await prochainJourOccupe(request);
    for (const [chemin, contenu] of [
      ['/', '.p-accueil__tournois a.c-card__lien'],
      ['/tournois', '.c-tournament-directory__nom a'],
      [`/calendrier?mois=${mois}`, '.c-calendar__nom, .c-agenda__nom'],
      [`/tournois/${avecHeure.slug}`, '.c-tournament-header'],
    ] as const) {
      const reponse = await page.goto(`${prefixe}${chemin}`);
      expect(reponse?.status(), chemin).toBe(200);
      await expect(page.locator(contenu).filter({ visible: true }).first(), chemin).toBeVisible();
      const principal = page.locator('main');
      await expect(principal.getByRole('button', { name: inscription.action }), chemin).toHaveCount(0);
      await expect(principal.getByRole('link', { name: inscription.action }), chemin).toHaveCount(0);
      await expect(principal.getByText(inscription.etat, { exact: true }), chemin).toHaveCount(0);
    }
  });

  test(`aucun chemin ouvert ne nomme un mineur ou un joueur masqué (${accueil})`, async ({ page, request }, info) => {
    test.skip(info.project.name !== largeur, 'Réponses du serveur : une largeur par langue');
    // Le contrôle sait échouer
    expect(fuites(INTERDITS.map((nom) => `<p>${nom}</p>`).join(''))).toEqual(INTERDITS);
    const plein = await trouver(request, (f) => f.inscrits > 96);
    const jeunes = await trouver(request, (f) => f.categorie === 'jeunes' && f.inscrits > 0);
    const { teams } = await lire<Participants>(
      request,
      `tournois/${(await trouver(request, (f) => f.inscrits > 0 && f.jeux[0]!.participants === 'teams')).slug}/participants`,
    );
    expect(teams.length).toBeGreaterThan(0);
    const { non_affiches, joueurs } = await lire<Participants>(request, `tournois/${plein.slug}/participants`);
    expect(non_affiches).toBeGreaterThan(0);
    const compte = (n: number) => new RegExp(`(?<!\\d)${n}(?!\\d)`);

    // Les pages d'où l'ouverture mène désormais aux participants, et celles-ci : le HTML entier, données comprises.
    // Chacune montre aussi ce qu'on en attend : une page « indisponible » répond 200 et ne nomme personne
    const attendus: [chemin: string, selecteur: string, texte?: string | RegExp][] = [
      ['/', '.p-accueil__tournois a.c-card__lien'],
      ['/tournois', '.c-tournament-directory__nom a'],
      ['/calendrier', '.p-calendrier__grille, .p-calendrier__agenda'],
      ['/jeux/tekken-8', '.p-jeu__tout'],
      ['/lieux/cyber-akpakpa', '.p-lieu__tout'],
      ['/communautes/tekken-cotonou', '.p-communaute__tout'],
      [`/tournois/${plein.slug}`, '.c-tournament-header'],
      [`/tournois/${plein.slug}/participants`, '.c-participant-list__nom', joueurs[0]!.pseudo],
      [`/tournois/${plein.slug}/participants`, '.c-participant-list__masques', compte(non_affiches)],
      [`/tournois/${jeunes.slug}/participants`, '.c-participant-list__masques', compte(jeunes.inscrits)],
      ...teams.slice(0, 3).flatMap(({ slug, nom }): typeof attendus => [
        [`/teams/${slug}`, 'h1', nom],
        [`/teams/${slug}/tournois`, 'h1', nom],
      ]),
    ];
    for (const [chemin, selecteur, texte = /\S/] of attendus) {
      const reponse = (await page.goto(`${prefixe}${chemin}`))!;
      expect(reponse.status(), chemin).toBe(200);
      const contenu = page.locator(selecteur).filter({ visible: true }).first();
      await expect(contenu, chemin).toBeVisible();
      await expect(contenu, chemin).toContainText(texte);
      expect(fuites(await reponse.text()), chemin).toEqual([]);
    }
    // Aucune page n'est prévue pour un non affichable : son profil ne répond pas
    expect((await request.get(`${prefixe}/joueurs/dossou_fc/tournois`)).status()).toBe(404);
  });
}

test('au clavier : la bascule mène au calendrier, puis un jour de la grille se choisit', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1024, 'La grille remplace l’agenda à partir de 1024 px');
  await page.goto('/tournois');
  const bascule = page.locator('.c-tournament-view-switch a[href="/calendrier"]');
  const atteindre = async (cible: typeof bascule) => {
    const atteint = () => cible.evaluate((lien) => lien === document.activeElement);
    for (let rang = 0; rang < 80 && !(await atteint()); rang += 1) await page.keyboard.press('Tab');
    await expect(cible).toBeFocused();
    await expect(cible).toBeInViewport();
  };

  // Une touche pendant que React reprend la page se perd
  await attendreHydratation(bascule);
  await atteindre(bascule);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/calendrier');
  const jour = page.locator('.c-calendar__numero[href]').first();
  const adresse = (await jour.getAttribute('href'))!;
  await atteindre(jour);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(adresse);
});
