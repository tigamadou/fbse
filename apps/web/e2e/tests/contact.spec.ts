import { type APIRequestContext, expect, type Page, type Route, test } from '@playwright/test';
import { randomInt, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import { verifierAccessibilite } from '../outils/accessibilite';
import { attendreHydratation } from '../outils/hydratation';
import { zonesTropPetites } from '../outils/zone-tactile';

// Par défaut, la bibliothèque télécharge son wasm d'un CDN
const wasm = createRequire(import.meta.url).resolve('zxing-wasm/reader/zxing_reader.wasm');
prepareZXingModule({ overrides: { wasmBinary: new Uint8Array(readFileSync(wasm)).buffer } });

const REFERENCE = /^FBSE-\d{4}-[A-Z0-9]{6}$/;
const MESSAGE = 'Message d’essai du formulaire de contact, sans rien de réel.';
const MAILPIT = 'http://mailpit:8025/api/v1';
const ETIQUETTE = `tag:lot-${process.env.AGENT_LOT || 'principal'}`;

// ---- Le site sans Caddy. « web » est un domaine que Chromium force en HTTPS : le navigateur l'atteint sous un autre nom
const SANS_CADDY = 'http://site-direct:3000';
test.use({ launchOptions: { args: ['--host-resolver-rules=MAP site-direct web'] } });

// ---- Visiteurs : la limite compte par adresse IP et par adresse e-mail, aucune n'est reprise d'un test à l'autre

const adresseIp = () => `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;

function visiteur() {
  const marque = randomUUID().slice(0, 8);
  return { nom: `Visiteur ${marque}`, courriel: `contact-${marque}@example.org`, message: `${MESSAGE} ${marque}` };
}
type Visiteur = ReturnType<typeof visiteur>;

/** Se présente au site, sans Caddy, avec une adresse IP fictive. */
const changerIp = (page: Page) => page.setExtraHTTPHeaders({ 'x-forwarded-for': adresseIp() });

// ---- Mailpit, partagé par tous les lots : on cherche ses messages, on n'en supprime aucun

type Resume = { ID: string; To: { Address: string }[]; ReplyTo: { Address: string }[] };

async function chercher(request: APIRequestContext, critere: string): Promise<Resume[]> {
  const reponse = await request.get(`${MAILPIT}/search?query=${encodeURIComponent(`${ETIQUETTE} ${critere}`)}`);
  expect(reponse.status()).toBe(200);
  return (await reponse.json()).messages;
}

/** Les deux e-mails d'une référence : celui à la fédération, puis l'accusé à l'auteur. */
async function emails(request: APIRequestContext, reference: string, auteur: string) {
  let trouves: Resume[] = [];
  await expect
    .poll(async () => (trouves = await chercher(request, `"${reference}"`)).length, { timeout: 30_000 })
    .toBe(2);
  const lire = async (resume: Resume) => {
    const detail = await (await request.get(`${MAILPIT}/message/${resume.ID}`)).json();
    return {
      a: resume.To.map(({ Address }) => Address),
      repondreA: (resume.ReplyTo ?? []).map(({ Address }) => Address),
      contenu: `${detail.Subject}\n${detail.Text}\n${detail.HTML}`,
    };
  };
  const [un, deux] = [await lire(trouves[0]!), await lire(trouves[1]!)];
  const [federation, accuse] = un.a.includes(auteur) ? [deux, un] : [un, deux];
  expect(accuse.a).toEqual([auteur]);
  expect(federation.a).not.toContain(auteur);
  return { federation, accuse };
}

// ---- Le formulaire

/** Ouvre la page et rend sa réponse ; `hydrate` : attend que le formulaire ait repris la main. */
async function ouvrir(page: Page, hydrate: boolean, adresse = '/contact') {
  const reponse = await page.goto(adresse);
  if (hydrate) {
    const formulaire = page.locator('form');
    await attendreHydratation(formulaire);
    await expect(formulaire).toHaveClass(/\bis-hydrate\b/);
  }
  return reponse;
}

async function saisir(page: Page, saisie: Visiteur): Promise<void> {
  await page.locator('#champ-nom').fill(saisie.nom);
  await page.locator('#champ-courriel').fill(saisie.courriel);
  await page.locator('#champ-message').fill(saisie.message);
  await page.locator('#champ-accord').check();
}

const envoyer = (page: Page) => page.getByRole('button', { name: 'Envoyer le message' }).click();
const succes = (page: Page) => page.getByRole('group', { name: 'Message envoyé' });
const resume = (page: Page) => page.getByRole('group', { name: 'Corrigez les champs suivants' });

/** La référence affichée au succès ; l'envoi passe par l'API et la base. */
async function reference(page: Page): Promise<string> {
  await expect(succes(page)).toBeFocused({ timeout: 20_000 });
  const texte = await succes(page).locator('strong').innerText();
  expect(texte).toMatch(REFERENCE);
  return texte;
}

async function saisieConservee(page: Page, saisie: Visiteur): Promise<void> {
  await expect(page.locator('#champ-nom')).toHaveValue(saisie.nom);
  await expect(page.locator('#champ-courriel')).toHaveValue(saisie.courriel);
  await expect(page.locator('#champ-message')).toHaveValue(saisie.message);
}

test.describe('envois, sans Caddy', () => {
  test.use({ baseURL: SANS_CADDY });
  test.beforeEach(async ({ page }) => {
    await changerIp(page);
  });

  for (const [mode, javaScriptEnabled] of [
    ['avec JavaScript', true],
    ['sans JavaScript', false],
  ] as const) {
    test.describe(mode, () => {
      test.use({ javaScriptEnabled });

      test('un envoi valide affiche la référence et l’adresse, et part en deux e-mails', async ({ page, request }) => {
        const saisie = visiteur();
        await ouvrir(page, javaScriptEnabled);
        await saisir(page, saisie);

        await envoyer(page);

        const ref = await reference(page);
        await expect(succes(page)).toContainText(saisie.courriel);
        expect(new URL(page.url()).search).toBe('');
        const { federation } = await emails(request, ref, saisie.courriel);
        expect(federation.repondreA).toEqual([saisie.courriel]);
        expect(federation.contenu).toContain(saisie.message);
      });

      test('un signalement : ni nom, ni adresse, ni message à la fédération ; l’accusé tait le mot', async ({
        page,
        request,
      }) => {
        const saisie = visiteur();
        await ouvrir(page, javaScriptEnabled);
        await page.locator('#champ-objet').selectOption('signalement');
        await page.locator('#champ-page_concernee').fill('fbse.bj/j/pseudo-fictif');
        await saisir(page, saisie);

        await envoyer(page);

        const { federation, accuse } = await emails(request, await reference(page), saisie.courriel);
        for (const secret of [saisie.nom, saisie.courriel, saisie.message, 'pseudo-fictif']) {
          expect(federation.contenu).not.toContain(secret);
        }
        expect(federation.repondreA).toEqual([]);
        expect(accuse.contenu.toLowerCase()).not.toContain('signalement');
      });

      test('un référencement part à sa boîte, avec son message', async ({ page, request }) => {
        const saisie = visiteur();
        await ouvrir(page, javaScriptEnabled, '/contact?objet=referencement');
        await expect(page.locator('#champ-objet')).toHaveValue('referencement');
        await saisir(page, saisie);

        await envoyer(page);

        const { federation } = await emails(request, await reference(page), saisie.courriel);
        expect(federation.a).toEqual(['referencement@fbse.test']);
        expect(federation.contenu).toContain('Référencer une communauté ou un lieu');
        expect(federation.contenu).toContain(saisie.message);
        expect(federation.repondreA).toEqual([saisie.courriel]);
      });

      test('« Signaler un lien » : la page est préremplie, la saisie prime après une erreur', async ({
        page,
        request,
      }) => {
        const saisie = visiteur();
        await ouvrir(page, javaScriptEnabled, '/contact?objet=signalement&page=/communautes/essai-fictif');
        const concernee = page.locator('#champ-page_concernee');
        await expect(concernee).toHaveValue('/communautes/essai-fictif');
        await concernee.fill('/communautes/corrige');
        await saisir(page, saisie);
        await page.locator('#champ-accord').uncheck();

        await envoyer(page);

        await expect(resume(page)).toBeFocused({ timeout: 20_000 });
        await expect(concernee).toHaveValue('/communautes/corrige');
        await concernee.fill('');

        await envoyer(page);

        await expect(resume(page)).toBeFocused({ timeout: 20_000 });
        await expect(concernee).toHaveValue('');
        await page.locator('#champ-accord').check();

        await envoyer(page);

        const { federation } = await emails(request, await reference(page), saisie.courriel);
        expect(federation.contenu).not.toContain('essai-fictif');
        expect(federation.contenu).not.toContain('corrige');
      });

      test('Presse sans média, message court, sans accord : une erreur par champ', async ({ page }) => {
        const saisie = { ...visiteur(), message: 'Trop court' };
        await ouvrir(page, javaScriptEnabled);
        await page.locator('#champ-objet').selectOption('presse');
        await saisir(page, saisie);
        await page.locator('#champ-accord').uncheck();

        await envoyer(page);

        await expect(resume(page)).toBeFocused({ timeout: 20_000 });
        await expect(resume(page).getByRole('link')).toHaveText([
          'Indiquez le nom du média',
          '20 caractères minimum',
          'Votre accord est nécessaire',
        ]);
        await expect(page.locator('#champ-media')).toHaveAccessibleDescription('Indiquez le nom du média');
        await expect(page.locator('#champ-message')).toHaveAccessibleDescription(/20 caractères minimum/);
        await expect(page.locator('#champ-accord')).toHaveAccessibleDescription('Votre accord est nécessaire');
        await expect(page.locator('#champ-objet')).toHaveValue('presse');
        await saisieConservee(page, saisie);
      });

      test('nom trop long et objet inconnu : l’erreur est sur son champ', async ({ page }) => {
        const saisie = { ...visiteur(), nom: 'N'.repeat(121) };
        await ouvrir(page, javaScriptEnabled);
        await page.locator('#champ-nom').evaluate((champ) => champ.removeAttribute('maxlength'));
        await page.locator('#champ-objet').evaluate((liste: HTMLSelectElement) => liste.add(new Option('?', 'autre')));
        await page.locator('#champ-objet').selectOption('autre');
        await saisir(page, saisie);

        await envoyer(page);

        await expect(resume(page)).toBeFocused({ timeout: 20_000 });
        await expect(page.locator('#champ-objet')).toHaveAccessibleDescription('Saisie invalide');
        await expect(page.locator('#champ-nom')).toHaveAccessibleDescription('Saisie trop longue');
        await saisieConservee(page, saisie);
      });
    });
  }

  // La langue de la page part avec le formulaire : l'accusé la suit (spec § 10)
  for (const [mode, javaScriptEnabled] of [
    ['avec JavaScript', true],
    ['sans JavaScript', false],
  ] as const) {
    test.describe(`en anglais, ${mode}`, () => {
      test.use({ javaScriptEnabled });

      test('un envoi depuis /en/contact part en anglais', async ({ page, request }) => {
        const saisie = visiteur();
        await ouvrir(page, javaScriptEnabled, '/en/contact');
        await saisir(page, saisie);

        await page.getByRole('button', { name: 'Send message' }).click();

        const bloc = page.getByRole('group', { name: 'Message sent' });
        await expect(bloc).toBeFocused({ timeout: 20_000 });
        const { accuse } = await emails(request, await bloc.locator('strong').innerText(), saisie.courriel);
        expect(accuse.contenu).toContain('Your message has been received');
        expect(accuse.contenu).not.toContain('Votre message');
      });
    });
  }

  // Entre le navigateur et le site : réseau coupé, proxy en erreur, site en cours de redéploiement
  for (const [panne, casser] of [
    ['réseau coupé', (route: Route) => route.abort()],
    ['502 du proxy', (route: Route) => route.fulfill({ status: 502, contentType: 'text/html', body: '<h1>502</h1>' })],
  ] as const) {
    test(`envoi interrompu (${panne}) : saisie gardée, adresse de secours, nouvel essai`, async ({ page }) => {
      const saisie = visiteur();
      await ouvrir(page, true);
      await page.locator('#champ-objet').selectOption('presse');
      await page.locator('#champ-media').fill('La Nation');
      await saisir(page, saisie);
      await page.evaluate(() => ((window as { marque?: boolean }).marque = true));
      // Seul l'appel de l'action est coupé : il n'atteint ni le site ni la limite d'envoi
      const appel = (route: Route) => (route.request().method() === 'POST' ? casser(route) : route.fallback());
      await page.route('**/contact', appel);

      await envoyer(page);

      const blocage = page.getByRole('group', { name: 'Envoi non confirmé' });
      await expect(blocage).toBeFocused({ timeout: 20_000 });
      await expect(blocage.getByRole('link', { name: 'contact@fbse.bj' })).toBeVisible();
      await expect(succes(page)).toHaveCount(0);
      await expect(page.locator('#champ-objet')).toHaveValue('presse');
      await expect(page.locator('#champ-media')).toHaveValue('La Nation');
      await expect(page.locator('#champ-accord')).toBeChecked();
      await saisieConservee(page, saisie);

      await page.unroute('**/contact', appel);
      await envoyer(page);

      await reference(page);
      // Aucun rechargement du document entre les deux essais
      expect(await page.evaluate(() => (window as { marque?: boolean }).marque)).toBe(true);
    });
  }

  for (const { langue, adresse, bouton, titre, texte } of [
    {
      langue: 'fr',
      adresse: '/contact',
      bouton: 'Envoyer le message',
      titre: 'Envoi non confirmé',
      texte: 'L’envoi de votre message n’a pas été confirmé.',
    },
    {
      langue: 'en',
      adresse: '/en/contact',
      bouton: 'Send message',
      titre: 'Sending not confirmed',
      texte: 'We could not confirm that your message was sent.',
    },
  ]) {
    test(`état de panne en ${langue} : envoi non confirmé, sans débordement`, async ({ page }, info) => {
      await ouvrir(page, true, adresse);
      await saisir(page, visiteur());
      await page.route('**/contact', (route) =>
        route.request().method() === 'POST' ? route.abort() : route.fallback(),
      );

      await page.getByRole('button', { name: bouton }).click();

      const blocage = page.getByRole('group', { name: titre });
      await expect(blocage).toBeFocused({ timeout: 20_000 });
      await expect(blocage).toContainText(texte);
      await verifierAccessibilite(page);
      const debordement = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(debordement).toBe(0);
      await page.screenshot({
        path: `resultats/captures/contact-panne-${langue}-${info.project.name}.png`,
        style: 'nextjs-portal { display: none }',
      });
    });
  }

  test('limite : le sixième envoi d’une même adresse IP est refusé, la saisie reste', async ({ page }, info) => {
    test.skip(info.project.name !== '375', 'la limite ne dépend pas de la largeur');
    test.slow();
    for (let envoi = 1; envoi <= 5; envoi += 1) {
      await ouvrir(page, true);
      await saisir(page, visiteur());
      await envoyer(page);
      await reference(page);
    }
    const saisie = visiteur();
    await ouvrir(page, true);
    await saisir(page, saisie);

    await envoyer(page);

    const blocage = page.getByRole('group', { name: 'Message non envoyé' });
    await expect(blocage).toBeFocused({ timeout: 20_000 });
    await expect(blocage).toContainText('Trop de messages envoyés.');
    await saisieConservee(page, saisie);

    // Depuis une autre adresse, le même envoi passe : l'adresse du visiteur arrive bien à l'API
    await changerIp(page);
    await envoyer(page);
    await reference(page);
  });

  test('champ piège rempli : un succès, et aucun e-mail', async ({ page, request }) => {
    const piege = visiteur();
    await ouvrir(page, true);
    await saisir(page, piege);
    await page.locator('#champ-site_web').fill('https://spam.example');
    await envoyer(page);
    await reference(page);

    // Un envoi normal, parti après : ses e-mails arrivés, ceux du premier le seraient aussi
    const temoin = visiteur();
    await ouvrir(page, true);
    await saisir(page, temoin);
    await envoyer(page);
    await emails(request, await reference(page), temoin.courriel);

    expect(await chercher(request, `to:${piege.courriel}`)).toEqual([]);
  });
});

// Un seul envoi par ce chemin : Caddy impose l'adresse du conteneur, limitée à cinq envois par heure
test('chaîne réelle par Caddy : succès et deux e-mails', async ({ page, request }, info) => {
  test.skip(info.project.name !== '375', 'la chaîne ne dépend pas de la largeur');
  const saisie = visiteur();
  await ouvrir(page, true);
  await saisir(page, saisie);

  await envoyer(page);

  await emails(request, await reference(page), saisie.courriel);
});

test('les champs d’un autre objet sont masqués', async ({ page }) => {
  await ouvrir(page, true);
  const media = page.locator('#champ-media');
  const concernee = page.locator('#champ-page_concernee');
  const numero = page.getByRole('link', { name: '138' });
  for (const absent of [media, concernee, numero]) await expect(absent).toBeHidden();

  await page.locator('#champ-objet').selectOption('presse');
  await expect(page.getByRole('textbox', { name: 'Média (obligatoire)' })).toBeVisible();
  await expect(concernee).toBeHidden();

  await page.locator('#champ-objet').selectOption('signalement');
  await expect(page.getByRole('textbox', { name: 'Page ou profil concerné (facultatif)' })).toBeVisible();
  await expect(numero).toHaveAttribute('href', 'tel:138');
  await expect(media).toBeHidden();
});

test('scripts jamais chargés : les champs de tous les objets et le 138 restent affichés', async ({ page }) => {
  await page.route(/\/_next\/.*\.js/, (route) => route.abort());

  await page.goto('/contact');

  await expect(page.getByRole('textbox', { name: 'Média (objet Presse) (obligatoire)' })).toBeVisible();
  await expect(page.locator('#champ-page_concernee')).toBeVisible();
  await expect(page.getByRole('link', { name: '138' })).toBeVisible();
});

test('?objet=partenariat préremplit', async ({ page }) => {
  await page.goto('/contact?objet=partenariat');

  await expect(page.locator('#champ-objet')).toHaveValue('partenariat');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/contact$/);
});

test('une page externe ou un autre objet est ignoré', async ({ page }) => {
  for (const parametres of [
    'objet=signalement&page=https://exemple.test/x',
    'objet=signalement&page=//exemple.test/x',
    'objet=presse&page=/communautes/x',
  ]) {
    await page.goto(`/contact?${parametres}`);

    await expect(page.locator('#champ-page_concernee')).toHaveValue('');
    // Seul le choix de la langue reprend l'adresse, encodée, et il reste sur le site
    await expect(page.locator('a[href*="exemple.test"]:not(.c-lang-switch__lien)')).toHaveCount(0);
    await expect(page.locator('a[href*="exemple.test"]:not([href^="/contact?"], [href^="/en/contact?"])')).toHaveCount(
      0,
    );
  }
});

test('page préremplie en anglais', async ({ page }) => {
  await page.goto('/en/contact?objet=signalement&page=/en/communautes/essai-fictif');

  await expect(page.locator('#champ-page_concernee')).toHaveValue('/en/communautes/essai-fictif');
});

for (const [prefixe, langue] of [
  ['', 'fr'],
  ['/en', 'en'],
] as const) {
  test(`référencement et page préremplie : accessibles, sans débordement (${langue})`, async ({ page }, info) => {
    for (const [objet, parametres] of [
      ['referencement', 'objet=referencement'],
      ['signalement', 'objet=signalement&page=/communautes/essai-fictif'],
    ] as const) {
      await ouvrir(page, true, `${prefixe}/contact?${parametres}`);

      await expect(page.locator('#champ-objet')).toHaveValue(objet);
      await verifierAccessibilite(page);
      const debordement = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(debordement).toBe(0);
      await page.screenshot({
        path: `resultats/captures/contact-${objet}-${langue}-${info.project.name}.png`,
        fullPage: true,
        style: 'nextjs-portal { display: none }',
      });
    }
  });
}

test('le QR se lit et mène à /contact', async ({ page }) => {
  await ouvrir(page, true);
  // « ouvrir » a attendu le masquage des champs des autres objets : pendant celui-ci, le QR remonte

  // Le badge de développement de Next, fixe en bas de fenêtre, peut recouvrir le code
  const image = await page.locator('.p-contact__qr .c-qr').screenshot({ style: 'nextjs-portal { display: none }' });
  const [resultat] = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true });

  expect(new URL(resultat!.text).pathname).toBe('/contact');
});

test('le SVG se télécharge sous fbse-contact.svg', async ({ page }) => {
  await page.goto('/contact');
  const attente = page.waitForEvent('download');

  await page.getByRole('link', { name: 'Télécharger le QR · SVG' }).click();

  expect((await attente).suggestedFilename()).toBe('fbse-contact.svg');
});

test('aucun bouton WhatsApp avec les données de démonstration', async ({ page }) => {
  await page.goto('/contact');

  await expect(page.locator('.p-contact__cadre')).toBeVisible();
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveCount(0);
  await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);
});

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('les champs conditionnels sont tous là, avec leur portée', async ({ page }) => {
    await page.goto('/contact');

    await expect(page.getByRole('textbox', { name: 'Média (objet Presse) (obligatoire)' })).toBeVisible();
    await expect(
      page.getByRole('textbox', { name: 'Page ou profil concerné (objet Signalement) (facultatif)' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: '138' })).toBeVisible();
  });

  test('les questions s’ouvrent', async ({ page }) => {
    await page.goto('/contact');
    const deuxieme = page.locator('.c-accordion__element').nth(1);
    await expect(deuxieme.locator('p')).toBeHidden();

    await deuxieme.locator('summary').click();

    await expect(deuxieme.locator('p')).toBeVisible();
    await expect(page.locator('.c-accordion__element').first().locator('p')).toBeHidden();
  });
});

test('les zones tactiles atteignent 44 px', async ({ page }) => {
  await ouvrir(page, true);
  const cibles = page.locator(
    '.p-contact a:visible, .p-contact summary, .p-contact button, .p-contact select, .p-contact label[for="champ-accord"]',
  );

  expect(await zonesTropPetites(await cibles.all())).toEqual([]);
  // La zone agrandie du lien de la politique n'écarte pas les lignes du libellé
  expect((await page.locator('label[for="champ-accord"] a').boundingBox())!.height).toBeLessThan(30);
});

for (const [mode, javaScriptEnabled] of [
  ['avec JavaScript', true],
  ['sans JavaScript', false],
] as const) {
  test.describe(`lien de la politique, ${mode}`, () => {
    test.use({ javaScriptEnabled });

    for (const prefixe of ['', '/en']) {
      test(`la politique s’ouvre depuis le formulaire sans perdre la saisie (${prefixe || '/'})`, async ({
        page,
        context,
      }) => {
        await ouvrir(page, javaScriptEnabled, `${prefixe}/contact`);
        const saisie = visiteur();
        await saisir(page, saisie);

        const attente = context.waitForEvent('page');
        await page.locator('label[for="champ-accord"] a').click();
        const politique = await attente;

        await expect(politique).toHaveURL(`${prefixe}/confidentialite`);
        await expect(politique.getByRole('heading', { level: 1 })).toBeVisible();
        await expect(page).toHaveURL(`${prefixe}/contact`);
        await saisieConservee(page, saisie);
        await expect(page.locator('#champ-accord')).toBeChecked();
      });
    }
  });
}

for (const [prefixe, langue] of [
  ['', 'fr'],
  ['/en', 'en'],
] as const) {
  test(`page conforme en ${langue}`, async ({ page }, info) => {
    const reponse = await ouvrir(page, true, `${prefixe}/contact`);

    expect(reponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', langue);
    await expect(page.locator('.c-accordion__element')).toHaveCount(5);
    await verifierAccessibilite(page);
    const debordement = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(debordement).toBe(0);
    await page.screenshot({
      path: `resultats/captures/contact-${langue}-${info.project.name}.png`,
      fullPage: true,
      style: 'nextjs-portal { display: none }',
    });
  });
}
