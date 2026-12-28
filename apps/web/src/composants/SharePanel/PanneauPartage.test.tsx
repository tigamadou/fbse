// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { installerSubstitutDialog } from '@/composants/Dialog/substitut';
import { canaux } from './canaux';
import { PanneauPartage } from './PanneauPartage';

const ADRESSE = 'https://fbse.bj/d/otk3';

const LIBELLES = {
  bouton: 'Partager',
  fermer: 'Fermer',
  copier: 'Copier',
  copie: 'Copié',
  annonceCopie: 'Lien copié',
  annonceSelection: 'Copie impossible : le lien est sélectionné',
  lien: 'Lien à partager',
  canaux: 'Envoyer par',
  telecharger: 'Télécharger le QR',
  pleinEcran: 'Afficher en plein écran',
  autresOptions: 'Autres options de partage et QR code',
};

const panneau = (
  <PanneauPartage
    adresse={ADRESSE}
    affichage="fbse.bj/d/otk3"
    titre="Partager le lien d'inscription"
    sousTitre="Open National"
    libelles={LIBELLES}
    canaux={canaux(ADRESSE, 'Open National')}
    telechargements={{ png: '/qr/d/otk3.png', svg: '/qr/d/otk3.svg' }}
    pleinEcran="/qr/d/otk3"
    qr={<div data-testid="qr" />}
  />
);

let retirer: () => void;

beforeEach(() => {
  retirer = installerSubstitutDialog();
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  retirer();
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, 'clipboard');
});

function pressePapiers(writeText: (texte: string) => Promise<void>) {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
}

const dialogue = () => document.querySelector('dialog')!;
const declencheur = () => screen.getByRole('link', { name: 'Partager' });
const champ = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Lien à partager', hidden: true });
const annonce = () => within(dialogue()).getByRole('status');
const bouton = (nom: string) => screen.getByRole('button', { name: nom });

function ouvrir() {
  render(panneau);
  fireEvent.click(declencheur());
}

/** Clic sur le bouton de copie, puis attente de la réponse du presse-papiers. */
const copier = (nom = 'Copier') =>
  act(async () => {
    fireEvent.click(bouton(nom));
  });

const attendre = (duree: number) =>
  act(() => {
    vi.advanceTimersByTime(duree);
  });

test('clic principal : ouvre le dialogue sans suivre le lien', () => {
  render(panneau);
  expect(declencheur().getAttribute('aria-haspopup')).toBe('dialog');
  expect(dialogue().open).toBe(false);

  expect(fireEvent.click(declencheur())).toBe(false);

  expect(dialogue().open).toBe(true);
});

test.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }])(
  'avec %o, le lien garde son effet',
  (options) => {
    render(panneau);

    expect(fireEvent.click(declencheur(), options)).toBe(true);
    expect(dialogue().open).toBe(false);
  },
);

test('en tête, le titre du préfixe et le nom du contenu ; puis les blocs dans l’ordre', () => {
  ouvrir();

  expect(screen.getByRole('heading', { name: "Partager le lien d'inscription" })).toBeTruthy();
  expect(dialogue().querySelector('.c-dialog__sous-titre')?.textContent).toBe('Open National');
  const blocs = [
    screen.getByTestId('qr'),
    champ(),
    bouton('Copier'),
    screen.getByRole('list', { name: 'Envoyer par' }),
    screen.getByRole('group', { name: 'Télécharger le QR' }),
    screen.getByRole('link', { name: 'Afficher en plein écran' }),
  ];
  blocs.slice(1).forEach((bloc, i) => {
    expect(blocs[i]!.compareDocumentPosition(bloc) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  expect(champ().value).toBe('fbse.bj/d/otk3');
  expect(champ().readOnly).toBe(true);
});

test('cinq canaux, ouverts dans un nouvel onglet sauf l’e-mail', () => {
  ouvrir();
  const liens = within(screen.getByRole('list', { name: 'Envoyer par' })).getAllByRole('link');

  expect(liens.map((lien) => lien.getAttribute('href'))).toEqual(canaux(ADRESSE, 'Open National').map((c) => c.href));
  expect(screen.getByRole('link', { name: 'WhatsApp' })).toBe(liens[0]);
  for (const lien of liens.slice(0, 4)) {
    expect(lien.getAttribute('target')).toBe('_blank');
    expect(lien.getAttribute('rel')).toBe('noopener noreferrer');
  }
  expect(liens[4]!.hasAttribute('target')).toBe(false);
});

test('deux liens de téléchargement et le plein écran', () => {
  ouvrir();

  for (const [nom, adresse] of [
    ['PNG', '/qr/d/otk3.png'],
    ['SVG', '/qr/d/otk3.svg'],
  ] as const) {
    const lien = screen.getByRole('link', { name: nom });
    expect(lien.getAttribute('href')).toBe(adresse);
    expect(lien.hasAttribute('download')).toBe(true);
  }
  expect(screen.getByRole('link', { name: 'Afficher en plein écran' }).getAttribute('href')).toBe('/qr/d/otk3');
});

test('copie réussie : adresse complète, « Copié » annoncé 2 secondes', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  pressePapiers(writeText);
  ouvrir();
  expect(annonce().textContent).toBe('');

  await copier();

  expect(writeText).toHaveBeenCalledWith(ADRESSE);
  expect(bouton('Copié')).toBeTruthy();
  expect(annonce().textContent).toBe('Lien copié');
  attendre(1999);
  expect(bouton('Copié')).toBeTruthy();
  attendre(1);
  expect(bouton('Copier')).toBeTruthy();
  expect(annonce().textContent).toBe('');
});

test('second clic : le délai repart', async () => {
  pressePapiers(vi.fn().mockResolvedValue(undefined));
  ouvrir();

  await copier();
  attendre(1500);
  await copier('Copié');
  attendre(1999);
  expect(bouton('Copié')).toBeTruthy();
  attendre(1);
  expect(bouton('Copier')).toBeTruthy();
});

test.each([
  ['refusé', () => pressePapiers(vi.fn().mockRejectedValue(new Error('refus')))],
  ['absent', () => {}],
])('presse-papiers %s : l’adresse complète est sélectionnée', async (_, preparer) => {
  preparer();
  ouvrir();

  await copier();

  expect(champ().value).toBe(ADRESSE);
  expect(document.activeElement).toBe(champ());
  expect([champ().selectionStart, champ().selectionEnd]).toEqual([0, ADRESSE.length]);
  expect(annonce().textContent).toBe(LIBELLES.annonceSelection);
  expect(bouton('Copier')).toBeTruthy();
});

test('fermeture : tout est remis à zéro', async () => {
  pressePapiers(vi.fn().mockResolvedValue(undefined));
  ouvrir();
  await copier();

  fireEvent.click(bouton('Fermer'));
  expect(dialogue().open).toBe(false);
  expect(vi.getTimerCount()).toBe(0);
  fireEvent.click(declencheur());

  expect(bouton('Copier')).toBeTruthy();
  expect(annonce().textContent).toBe('');
});

test('la fermeture retire aussi l’adresse complète du champ', async () => {
  ouvrir();
  await copier();

  fireEvent.click(bouton('Fermer'));

  expect(champ().value).toBe('fbse.bj/d/otk3');
});

test.each([
  ['acceptée', true],
  ['refusée', false],
])('une copie %s après la fermeture est ignorée', async (_, acceptee) => {
  let repondre = () => {};
  pressePapiers(() => new Promise<void>((oui, non) => (repondre = () => (acceptee ? oui() : non(new Error('refus'))))));
  ouvrir();
  fireEvent.click(bouton('Copier'));

  fireEvent.click(bouton('Fermer'));
  await act(async () => repondre());

  expect(vi.getTimerCount()).toBe(0);
  expect(champ().value).toBe('fbse.bj/d/otk3');
  fireEvent.click(declencheur());
  expect(bouton('Copier')).toBeTruthy();
  expect(annonce().textContent).toBe('');
});

test('au démontage, la minuterie est annulée', async () => {
  pressePapiers(vi.fn().mockResolvedValue(undefined));
  ouvrir();
  await copier();

  cleanup();

  expect(vi.getTimerCount()).toBe(0);
});

test('le champ annonce la longueur de l’adresse affichée, pour que la mise en page lui fasse place', () => {
  ouvrir();

  expect(champ().style.getPropertyValue('--c-share-panel-longueur')).toBe(String('fbse.bj/d/otk3'.length));
});

test('le bouton de copie réserve la largeur de son autre libellé', async () => {
  pressePapiers(vi.fn().mockResolvedValue(undefined));
  ouvrir();
  expect(bouton('Copier').getAttribute('data-autre')).toBe('Copié');

  await copier();

  expect(bouton('Copié').getAttribute('data-autre')).toBe('Copier');
});

const compact = <PanneauPartage {...panneau.props} declencheur="compact" />;
const lienCompact = () => screen.getByRole('link', { name: LIBELLES.autresOptions });

test('déclencheur compact : un lien nommé qui ouvre le dialogue sans suivre le lien', () => {
  render(compact);
  const lien = lienCompact();

  expect(lien.getAttribute('href')).toBe('/qr/d/otk3');
  expect(lien.getAttribute('aria-haspopup')).toBe('dialog');
  expect(lien.className).toBe('c-share-panel__declencheur c-share-panel__declencheur--compact');
  const dessins = [...lien.children];
  expect(dessins.map((dessin) => dessin.getAttribute('aria-hidden'))).toEqual(['true', 'true']);
  expect(dessins.map((dessin) => dessin.getAttribute('class'))).toEqual([
    'c-share-panel__options',
    'c-share-panel__qr-icone',
  ]);
  expect(screen.queryByRole('link', { name: 'Partager' })).toBeNull();

  expect(fireEvent.click(lien)).toBe(false);
  expect(dialogue().open).toBe(true);
});

test('compact avec Ctrl : le lien garde son effet', () => {
  render(compact);

  expect(fireEvent.click(lienCompact(), { ctrlKey: true })).toBe(true);
  expect(dialogue().open).toBe(false);
});

const destination = (cle: string, nom: string) => ({
  cle,
  nom,
  legende: `Vers ${nom}, par le lien de la FBSE`,
  adresse: `https://fbse.bj/k/tkc/${cle}`,
  affichage: `fbse.bj/k/tkc/${cle}`,
  canaux: canaux(`https://fbse.bj/k/tkc/${cle}`, 'Open National'),
  telechargements: { png: `/qr/k/tkc/${cle}.png`, svg: `/qr/k/tkc/${cle}.svg` },
  pleinEcran: `/qr/k/tkc/${cle}`,
  qr: <div data-testid={`qr-${cle}`} />,
});

const CHOIX = {
  titre: 'Choisissez vers où pointe le QR',
  fiche: { nom: 'Fiche', legende: 'Vers la fiche sur le site de la FBSE' },
  services: [destination('wa', 'WhatsApp'), destination('dc', 'Discord')],
};

function ouvrirChoix() {
  render(<PanneauPartage {...panneau.props} choix={CHOIX} />);
  fireEvent.click(declencheur());
}

const radio = (nom: string) => screen.getByRole<HTMLInputElement>('radio', { name: nom });
const choisir = (nom: string) => fireEvent.click(radio(nom));
const lien = (nom: string) => screen.getByRole('link', { name: nom }).getAttribute('href');
const legende = () => dialogue().querySelector('.c-share-panel__legende')!.textContent;

test('avec un choix : un groupe nommé, « Fiche » cochée', () => {
  ouvrirChoix();

  const groupe = screen.getByRole('group', { name: CHOIX.titre });
  const options = within(groupe).getAllByRole<HTMLInputElement>('radio');
  expect(options.map((option) => option.closest('label')!.textContent)).toEqual(['Fiche', 'WhatsApp', 'Discord']);
  expect(options.map((option) => option.checked)).toEqual([true, false, false]);
  expect(new Set(options.map((option) => option.name)).size).toBe(1);
  expect(screen.getByTestId('qr')).toBeTruthy();
  expect(screen.queryByTestId('qr-wa')).toBeNull();
  expect(legende()).toBe(CHOIX.fiche.legende);
});

test('choisir un service change QR, légende, adresse, canaux, téléchargements et plein écran', () => {
  ouvrirChoix();

  choisir('WhatsApp');

  const wa = CHOIX.services[0]!;
  expect(radio('WhatsApp').checked).toBe(true);
  expect(screen.getByTestId('qr-wa')).toBeTruthy();
  expect(screen.queryByTestId('qr')).toBeNull();
  expect(legende()).toBe(wa.legende);
  expect(champ().value).toBe(wa.affichage);
  expect(champ().style.getPropertyValue('--c-share-panel-longueur')).toBe(String(wa.affichage.length));
  const envois = within(screen.getByRole('list', { name: 'Envoyer par' })).getAllByRole('link');
  expect(envois.map((envoi) => envoi.getAttribute('href'))).toEqual(wa.canaux.map((canal) => canal.href));
  expect(lien('PNG')).toBe(wa.telechargements.png);
  expect(lien('SVG')).toBe(wa.telechargements.svg);
  expect(lien('Afficher en plein écran')).toBe(wa.pleinEcran);
  expect(declencheur().getAttribute('href')).toBe('/qr/d/otk3');

  choisir('Fiche');

  expect(screen.getByTestId('qr')).toBeTruthy();
  expect(champ().value).toBe('fbse.bj/d/otk3');
  expect(lien('Afficher en plein écran')).toBe('/qr/d/otk3');
});

test('la copie porte sur l’adresse choisie', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  pressePapiers(writeText);
  ouvrirChoix();
  choisir('WhatsApp');

  await copier();

  expect(writeText).toHaveBeenCalledWith('https://fbse.bj/k/tkc/wa');
});

test.each([
  ['refusé', () => pressePapiers(vi.fn().mockRejectedValue(new Error('refus')))],
  ['absent', () => {}],
])('presse-papiers %s après un choix : l’adresse complète du service est sélectionnée', async (_, preparer) => {
  preparer();
  ouvrirChoix();
  choisir('WhatsApp');

  await copier();

  const { adresse } = CHOIX.services[0]!;
  expect(adresse).toBe('https://fbse.bj/k/tkc/wa');
  expect(champ().value).toBe(adresse);
  expect(document.activeElement).toBe(champ());
  expect([champ().selectionStart, champ().selectionEnd]).toEqual([0, adresse.length]);
  expect(annonce().textContent).toBe(LIBELLES.annonceSelection);
});

test('changer de choix remet « Copier » à zéro', async () => {
  pressePapiers(vi.fn().mockResolvedValue(undefined));
  ouvrirChoix();
  await copier();

  choisir('Discord');

  expect(bouton('Copier')).toBeTruthy();
  expect(annonce().textContent).toBe('');
  expect(vi.getTimerCount()).toBe(0);
});

test.each([
  ['acceptée', true],
  ['refusée', false],
])('une copie %s après un changement de choix est ignorée', async (_, acceptee) => {
  let repondre = () => {};
  pressePapiers(() => new Promise<void>((oui, non) => (repondre = () => (acceptee ? oui() : non(new Error('refus'))))));
  ouvrirChoix();
  fireEvent.click(bouton('Copier'));

  choisir('WhatsApp');
  await act(async () => repondre());

  expect(bouton('Copier')).toBeTruthy();
  expect(annonce().textContent).toBe('');
  expect(champ().value).toBe('fbse.bj/k/tkc/wa');
  expect(vi.getTimerCount()).toBe(0);
});

test('après un repli sélectionné, le champ suit le nouveau choix', async () => {
  ouvrirChoix();
  await copier();
  expect(champ().value).toBe(ADRESSE);

  choisir('WhatsApp');

  expect(champ().value).toBe('fbse.bj/k/tkc/wa');
  expect(annonce().textContent).toBe('');
});

test('la fermeture revient à la fiche', async () => {
  ouvrirChoix();
  choisir('WhatsApp');
  await copier();

  fireEvent.click(bouton('Fermer'));
  fireEvent.click(declencheur());

  expect(radio('Fiche').checked).toBe(true);
  expect(champ().value).toBe('fbse.bj/d/otk3');
});

test('sans choix : ni groupe ni légende', () => {
  ouvrir();

  expect(screen.queryByRole('radio')).toBeNull();
  expect(screen.queryByRole('group', { name: CHOIX.titre })).toBeNull();
  expect(dialogue().querySelector('.c-share-panel__legende')).toBeNull();
});
