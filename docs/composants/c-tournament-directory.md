# c-tournament-directory

- **Rôle** : les lignes de l'annuaire des tournois
- **Code** : `apps/web/src/composants/TournamentDirectory/`
- **Pages** : annuaire des tournois ; démonstration : `/demo/composants/c-tournament-directory`
- **Lot** : Tournois, annuaire · **Statut** : fait

`TournamentDirectory({ langue, tournois, adresse })`, composant serveur, sans JavaScript. `tournois` : `LigneTournoi[]`,
montrés dans l'ordre reçu ; `adresse(slug)` : l'adresse localisée de la page, ou `undefined`.

- Une ligne : date, code du premier jeu (« + n » au-delà), nom, label et jeux, lieu et département, format, inscrits,
  statut. Avec une page, toute la ligne y mène ; sans page, ni lien ni flèche.
- L'année ne s'écrit que si elle diffère de l'année en cours au Bénin ; sur plusieurs jours, la fin suit le début.
- Inscrits : « 96 / 128 inscrits » pour un seul jeu à places limitées, sinon « 96 inscrits ». L'ouverture des
  inscriptions ne s'annonce que sur un tournoi à venir.
- Nom et lieu saisis dans une autre langue que la page portent `lang`.
- Sous 768 px : code, nom, « date · lieu », puis statut et inscrits ; le lieu passe sous la date quand il n'y tient pas.
  Label, département et format sont masqués ; les noms des jeux le sont à l'écran seulement, les lecteurs d'écran les
  lisent.
  De 768 à 1023 px : date, code, texte, statut. Au-delà : une rangée de colonnes.
- Sans tournoi, le composant ne rend rien : les états vides sont à la page.
