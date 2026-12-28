# c-community-directory

- **Rôle** : les cartes des communautés : sigle, nom, jeux, type, ville, plateformes, membres, « Rejoindre » et icône QR
- **Code** : `apps/web/src/composants/CommunityDirectory/`
- **Pages** : annuaire et fiche d'une communauté (lot des pages) ; démonstration : `/demo/composants/c-community-directory`
- **Lot** : `9-communautes-composants` (mission lieux-communautes) · **Statut** : fait

```ts
CommunityDirectory(p: { langue: Langue; communautes: LigneCommunaute[]; adresse: Adresse; niveau?: 2 | 3 })
```

Composant serveur. Sans communauté, il ne rend rien : les états vides sont à la page. L'ordre reçu est gardé. `niveau={3}`
sous le titre d'un bloc (« Communautés similaires »).

- **Sous-titre** : un ou deux jeux nommés, « Multi-jeux » dès trois ; « féminine » ou « scolaire » ; la ville, ou
  « Nationale ».
- **Plateformes** en pastilles à partir de 768 px ; **membres** masqués à zéro.
- **« Rejoindre · {plateforme} »** : premier lien publié, par le lien court `/k/<code>/<service>`, jamais l'adresse du
  groupe ; nouvel onglet, annoncé avec le nom de la communauté en `u-sr-only`, `nofollow`. Sans lien publié : « Voir la fiche », ou rien si la fiche n'est pas ouverte.
- **Icône QR** (`QrGroupe`, seule partie cliente) : modale avec le code, l'adresse et « Voir la fiche ». L'image n'est
  demandée qu'à l'ouverture ; sans JavaScript, l'icône mène au plein écran `/qr/k/<code>/<service>`.
- Grille d'une colonne, deux à partir de 768 px, trois à partir de 1024 px.
