import { expect, test } from 'vitest';
import { textesDuPrefixe, textesPartage } from '@/composants/SharePanel/textes';

test.each([
  ['fr', 'Partager la sélection', 'Scannez pour voir la sélection'],
  ['en', 'Share the national team', 'Scan to view the national team'],
] as const)('préfixe s : ses textes (%s)', (langue, titre, invitation) => {
  expect(textesDuPrefixe(textesPartage(langue), 's')).toEqual({ titre, invitation });
});

test.each([
  ['fr', 'l', 'Partager le lieu', 'Scannez pour voir le lieu'],
  ['en', 'l', 'Share the venue', 'Scan to view the venue'],
  ['fr', 'k', 'Partager la communauté', 'Scannez pour voir la communauté'],
  ['en', 'k', 'Share the community', 'Scan to view the community'],
] as const)('préfixes l et k : leurs textes (%s, %s)', (langue, prefixe, titre, invitation) => {
  expect(textesDuPrefixe(textesPartage(langue), prefixe)).toEqual({ titre, invitation });
});

test.each([
  [
    'fr',
    'Choisissez vers où pointe le QR',
    'Vers WhatsApp, par le lien de la FBSE',
    'Scannez pour rejoindre la communauté',
  ],
  ['en', 'Choose where the QR code leads', 'To WhatsApp, through the FBSE link', 'Scan to join the community'],
] as const)('les textes du choix suivent la langue (%s)', (langue, consigne, vers, invitation) => {
  const t = textesPartage(langue);

  expect(t.choix.titre).toBe(consigne);
  expect(t.choix.versService('WhatsApp')).toBe(vers);
  expect(t.invitationService).toBe(invitation);
});

test.each([
  ['fr', 'Partager le tournoi', 'Scannez pour voir le tournoi'],
  ['en', 'Share the tournament', 'Scan to view the tournament'],
] as const)('préfixe t : ses textes (%s)', (langue, titre, invitation) => {
  expect(textesDuPrefixe(textesPartage(langue), 't')).toEqual({ titre, invitation });
});
