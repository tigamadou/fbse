import { expect, test } from 'vitest';
import { canaux } from './canaux';

test("cinq canaux dans l'ordre, liens exacts", () => {
  const liste = canaux('https://fbse.bj/t/otk3', 'Open & #3 — Étape');
  const adresse = 'https%3A%2F%2Ffbse.bj%2Ft%2Fotk3';
  const titre = 'Open%20%26%20%233%20%E2%80%94%20%C3%89tape';

  expect(liste).toEqual([
    { cle: 'whatsapp', sigle: 'WA', nom: 'WhatsApp', href: `https://wa.me/?text=${titre}%20${adresse}` },
    {
      cle: 'facebook',
      sigle: 'FB',
      nom: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${adresse}`,
    },
    { cle: 'x', sigle: 'X', nom: 'X', href: `https://x.com/intent/tweet?url=${adresse}&text=${titre}` },
    { cle: 'telegram', sigle: 'TG', nom: 'Telegram', href: `https://t.me/share/url?url=${adresse}&text=${titre}` },
    { cle: 'email', sigle: '@', nom: 'Email', href: `mailto:?subject=${titre}&body=${adresse}` },
  ]);
});
