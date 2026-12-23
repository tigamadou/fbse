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
