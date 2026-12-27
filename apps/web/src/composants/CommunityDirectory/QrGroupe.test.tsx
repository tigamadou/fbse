// @vitest-environment jsdom
import { cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { installerSubstitutDialog } from '../Dialog/substitut';
import { QrGroupe } from './QrGroupe';

const proprietes = {
  pleinEcran: '/qr/k/tkc/wa',
  image: '/qr/k/tkc/wa.svg',
  adresse: 'fbse.bj/k/tkc/wa',
  titre: 'Alpha',
  fiche: '/communautes/alpha',
  libelles: { ouvrir: 'ouvrir', fermer: 'fermer', image: 'image', consigne: 'consigne', fiche: 'fiche' },
};

let retirer: () => void;
beforeEach(() => {
  retirer = installerSubstitutDialog();
});
afterEach(() => {
  cleanup();
  retirer();
});

const icone = () => screen.getByRole('link', { name: 'ouvrir' });

test('au rendu serveur : un lien vers le plein écran, sans image ni annonce de dialogue', () => {
  const html = renderToStaticMarkup(<QrGroupe {...proprietes} />);

  expect(html).toContain('<a class="c-community-directory__qr" href="/qr/k/tkc/wa" aria-label="ouvrir">');
  expect(html).not.toContain('<img');
  expect(html).not.toContain('.svg');
  expect(html).not.toContain('aria-haspopup');
});

test('au clic : la modale s’ouvre et demande alors l’image', () => {
  const { container } = render(<QrGroupe {...proprietes} />);
  expect(container.querySelector('img')).toBeNull();
  expect(icone().getAttribute('aria-haspopup')).toBe('dialog');

  const clic = createEvent.click(icone());
  fireEvent(icone(), clic);

  expect(clic.defaultPrevented).toBe(true);
  expect(screen.getByRole('dialog', { name: 'Alpha' }).hasAttribute('open')).toBe(true);
  const image = container.querySelector('img[src="/qr/k/tkc/wa.svg"]')!;
  expect([image.getAttribute('alt'), image.getAttribute('width'), image.getAttribute('height')]).toEqual([
    'image',
    '240',
    '240',
  ]);
  expect(container.querySelector('.c-community-directory__adresse')!.textContent).toBe('fbse.bj/k/tkc/wa');
  expect(screen.getByText('consigne')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'fiche' }).getAttribute('href')).toBe('/communautes/alpha');
});

test.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }])(
  'avec %o, le lien garde son effet',
  (modificateur) => {
    const { container } = render(<QrGroupe {...proprietes} />);

    const clic = createEvent.click(icone(), modificateur);
    // jsdom ne sait pas naviguer : on lit l'état de l'événement puis on l'annule
    let annule: boolean | undefined;
    const lire = (evenement: Event) => {
      annule = evenement.defaultPrevented;
      evenement.preventDefault();
    };
    window.addEventListener('click', lire);
    fireEvent(icone(), clic);
    window.removeEventListener('click', lire);

    expect(annule).toBe(false);
    expect(container.querySelector('dialog')!.hasAttribute('open')).toBe(false);
    expect(container.querySelector('img')).toBeNull();
  },
);

test('« Fermer » ferme et retire l’image', () => {
  const { container } = render(<QrGroupe {...proprietes} />);
  fireEvent.click(icone());

  fireEvent.click(screen.getByRole('button', { name: 'fermer' }));

  expect(container.querySelector('dialog')!.hasAttribute('open')).toBe(false);
  expect(container.querySelector('img')).toBeNull();
});

test('sans fiche, pas de lien vers elle', () => {
  render(<QrGroupe {...proprietes} fiche={undefined} />);
  fireEvent.click(icone());

  expect(screen.queryByRole('link', { name: 'fiche' })).toBeNull();
});
