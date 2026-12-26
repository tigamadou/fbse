# Spec 3b bis : noms des joueurs

État : **validée** par le porteur. Dépend de la 3b. Complète la 3b et la 2b, et les remplace sur un seul sujet : le nom des joueurs.
Les choix marqués **[décidé]** viennent du porteur ; les autres sont des propositions.

## 1. But

La FBSE est une fédération nationale : ses joueurs sont présentés sous leur nom, à côté de leur pseudo **[décidé]**.

**Réussi si** : on lit le nom d'un joueur majeur partout où il est présenté, et on le retrouve en cherchant son nom.

**Échec même si tout fonctionne** : le nom d'un mineur, d'un joueur d'âge inconnu ou d'un joueur masqué publié, trouvable par la recherche ou deviné
par comparaison ; un contact de joueur publié ; un texte légal qui promet encore le contraire de ce que le site affiche.

## 2. Périmètre

**Dedans** : enregistrement du prénom et du nom, refus correspondant à l'écriture des sélections Jeunes, affichage, recherche par nom, données de démonstration, nouvelle version de la politique de
confidentialité.

**Dehors**

| Sujet | Où |
|---|---|
| Écran de saisie | 6b |
| Nom d'un mineur, avec l'accord du responsable légal | 5a |
| Recherche globale | 7a |
| Lieux, communautés, associations | 3c |

## 3. Approches étudiées

| Approche | Compromis | Choix |
|---|---|---|
| **1. Mission à part, avant la 3c** | Le changement sensible est relu seul ; une spec et une PR de plus | **Retenue [décidé]** |
| 2. Avec la 3c | Une seule validation ; très grosse PR, où une fuite se verrait moins | Écartée |
| 3. Après la 3c | Nouvelles pages plus tôt ; profils sans nom plus longtemps | Écartée |

## 4. Qui a un nom publié

- Le nom est publié pour un joueur **affichable** (3b, § 5) dont le nom est enregistré, sauf sur la page d'une sélection : voir plus bas.
- **Mineur, d'âge inconnu, inscrit dans une sélection Jeunes ou masqué** : aucun nom, nulle part. Rien ne change pour eux **[décidé]**.
- **Un joueur marqué « mineur » ne peut pas avoir de nom enregistré.** L'écriture le refuse et la base aussi. La fédération vérifie donc la majorité
  avant de saisir un nom. Marquer mineur un joueur qui a un nom demande de retirer ce nom dans la même écriture. La 5a pourra lever cette règle.
- **Sélections Jeunes** : enregistrer une telle sélection ou son effectif marque déjà ses joueurs comme mineurs (2b). Si l'un d'eux a un nom, l'écriture
  entière est refusée, avec un message qui cite son pseudo : il faut d'abord retirer ce nom. Rien n'est effacé ni publié par ricochet. Même refus quand
  une sélection existante passe en catégorie Jeunes.
- Un joueur masqué garde le nom enregistré, et l'API le retient. De même si un joueur inscrit en Jeunes a été déclaré majeur ensuite.
- **Page d'une sélection** : les noms sont publiés seulement si **tous** les joueurs de l'effectif sont affichables, comme les liens vers les profils.
  Sinon aucun nom n'y figure : un seul joueur sans nom parmi des joueurs nommés désignerait le mineur. Le nom des majeurs reste lisible sur leur
  profil, dans l'annuaire et sur la page de leur team.
- **C'est l'API qui retient le nom** : le site ne le reçoit jamais. La `RegleMineurs` et `affichables()` restent les seuls endroits qui décident.
- **Contacts** : ni téléphone, ni e-mail, ni adresse d'un joueur ne sont enregistrés ou publiés **[décidé]**. Les identifiants de jeu (gamertags)
  restent affichés : ils servent à jouer et sont déjà publiés avec l'accord du joueur.

**Limites acceptées**

- Les règles ci-dessus portent sur le nom enregistré du joueur. Un texte libre (article, nom d'une compétition, membre du staff) peut citer une
  personne, comme aujourd'hui ; la page Protection des mineurs le dit déjà et permet d'en demander le retrait.
- Un joueur affichable dont le nom n'est pas encore saisi apparaît sous son seul pseudo. Sur une sélection dont tous les joueurs sont
  affichables, il peut donc être le seul sans nom ; cela ne dit rien de son âge, car les liens vers les profils y sont tous présents.

## 5. Données

| Champ ajouté au joueur | Règle |
|---|---|
| Prénom | 60 caractères au plus |
| Nom | 60 caractères au plus |

- Les deux ensemble ou aucun. Vides par défaut : la migration ne touche aucun joueur existant.
- Texte simple, espaces de début et de fin retirés, balises refusées, comme le pseudo. Accents, tirets, apostrophes et prénoms multiples acceptés.
- Affiché « Prénom Nom », tel que saisi, sans capitales forcées, identique en français et en anglais.
- L'adresse, le lien court et leur code viennent toujours du pseudo. Ils ne contiennent jamais le nom.
- Deux joueurs peuvent porter le même nom.

## 6. Affichage

Le pseudo reste le titre et le texte du lien. Le nom l'accompagne, en texte gris, plus petit. Sans nom : ni ligne vide, ni tiret, ni séparateur orphelin.

| Endroit | Place du nom |
|---|---|
| Profil, en-tête | À droite du pseudo dès 768 px, aligné sur sa ligne de base ; dessous à 375 px, avant le département (écrans 3a et 3b). Un nom long passe à la ligne |
| Annuaire, tableau | Sous le pseudo, dans la même cellule |
| Annuaire, cartes | Sous le pseudo |
| Team, effectif actuel | Sous le pseudo |
| Team, historique | Sous le pseudo, dans la même cellule |
| Sélection, effectif | Sous le pseudo, selon le § 4 |

**Inchangés, avec le seul pseudo** : fil d'Ariane, titre de l'onglet, lien court, QR et plein écran, palmarès d'une sélection, initiales d'un joueur sans
photo. La description d'un profil pour les moteurs de recherche et les partages contient le pseudo et le nom.

## 7. Recherche

- Le champ de `/joueurs` cherche dans le pseudo, le prénom et le nom. Son libellé devient « Pseudo ou nom » (« Nickname or name »).
- Chaque mot doit se trouver dans l'un des trois, sans tenir compte des accents ni de la casse : « ahouansou », « Rodrigue Ahou » et « kpakpato rodrigue »
  trouvent Kpakpato.
- Elle ne porte que sur les joueurs affichables : chercher le nom exact d'un joueur masqué donne la même réponse qu'un nom inconnu.
- Tri et index de A à Z restent sur le pseudo.

## 8. API

Un champ `nom` (texte, ou vide quand rien n'est à publier) s'ajoute au joueur dans ces réponses : `GET /api/v1/joueurs`, `/joueurs/{slug}`,
`/teams/{slug}` (effectif et historique), et à chaque ligne d'effectif de `/selections/{slug}`. « Vide » s'écrit `null`, que le nom soit absent ou
retenu : la réponse ne dit pas lequel. Aucune autre route ne le renvoie. Aucune requête SQL de plus par page.

## 9. Texte légal

Version **0.3** de la politique de confidentialité, provisoire, en français et en anglais. Les versions déjà publiées ne sont pas modifiées. La page
Protection des mineurs reste en 0.2 : elle promet déjà qu'aucun nom de mineur n'est affiché. Dans « Personnes présentées sur le site », les deux
points sur les joueurs et la première phrase du dernier paragraphe deviennent :

> - pour les joueurs des équipes nationales, leur pseudo et, selon les cas, leur nom, leur photo, leur rôle de capitaine, leur rang national, leur nombre
>   de sélections et leurs résultats ;
> - pour les joueurs de l'annuaire, leur pseudo et, selon les cas, leur nom, leur photo, leur département, leurs jeux, leurs identifiants de jeu, leurs
>   passages en team et le mois de leur entrée dans la base ;
>
> Les joueurs majeurs peuvent être présentés sous leur pseudo et leur nom. Leurs coordonnées personnelles ne sont pas publiées.

La suite du paragraphe ne change pas : moteurs de recherche, correction, retrait, photo, mineurs. « Le mois de leur entrée dans la base » corrige un
oubli de la 0.2, signalé dans la PR 312.

**Engagements de la fédération, que le site ne peut pas garantir** : vérifier la majorité avant de saisir un nom ; informer le joueur que son nom sera
public ; traiter une demande de retrait.

## 10. Données de démonstration

- Prénoms et noms **inventés**, courants au Bénin, pour les joueurs affichables. Kpakpato est « Rodrigue Ahouansou », comme sur la maquette.
- Cas limites : un joueur affichable sans nom ; un nom composé très long ; deux joueurs du même nom ; le joueur masqué a un nom.
- Aucun joueur ajouté ou retiré : les nombres affichés ne changent pas.

## 11. Critères d'acceptation

**Protection**
- [ ] Le nom enregistré d'un joueur masqué ou inscrit en Jeunes n'est dans **aucune** réponse de l'API ni page, données du navigateur comprises ; le chercher ne
      change ni le résultat, ni le total, ni les lettres de l'index.
- [ ] Un joueur marqué mineur avec un nom est refusé par l'écriture et par la base.
- [ ] Une sélection Jeunes qui compterait un joueur nommé est refusée avec un message clair, et rien n'est modifié : par son effectif comme par un
      changement de catégorie.
- [ ] Une sélection qui compte un joueur non affichable n'a aucun nom de joueur ; quand ce joueur redevient affichable, tous les noms saisis apparaissent.
- [ ] Un joueur nommé que l'on masque perd son nom public à la requête suivante.

**Affichage et recherche**
- [ ] Le nom est présent aux six endroits du § 6 et absent des endroits inchangés ; sans nom, aucun trou.
- [ ] Les recherches du § 7 donnent le résultat attendu, sans JavaScript aussi.
- [ ] Nom très long : aucun débordement à 375, 768, 1024, 1440 et 1920 px. En-tête du profil conforme aux écrans 3a et 3b.

**Ensemble**
- [ ] La politique de confidentialité est en 0.3, dans les deux langues ; la 0.2 reste en base, inchangée (la consultation publique des anciennes
      versions est hors v1, spec 2c).
- [ ] Contrôles d'accessibilité et `make poids` verts, plafonds inchangés ; fiches des composants modifiés à jour.
- [ ] `ci-ok` vert ; 100 % du code modifié couvert.

## 12. À confirmer par le porteur avant la mise en ligne

Base légale de la publication des noms et façon d'en informer les joueurs, avec le juriste ; formalités auprès de l'APDP ; noms réels.

## 13. Laissé au constructeur

Noms des champs en base, place du calcul de « Prénom Nom », styles exacts dans les tokens existants, choix des noms de démonstration.

## 14. Organisation du travail

Mission devteam `noms-joueurs`, branche `feature/noms-joueurs`, partie de `develop`. Plans :
[docs/superpowers/plans/noms-joueurs/](../plans/noms-joueurs/README.md). Quatre lots.

```
1-noms-api ──┬─ 2-noms-fiches
             └─ 3-noms-selections
4-confidentialite
```

Les lots 1 et 4 démarrent ensemble ; les lots 2 et 3 attendent le 1.

### Lots

Chemins relatifs à `apps/web/` sauf mention `api:` (`apps/api/apps/`) ou `docs/`.

| Lot | Attend | Profil | Contenu | Fichiers exclusifs |
|---|---|---|---|---|
| `1-noms-api` | | complet | Champs, contraintes, services, refus des sélections Jeunes, recherche, réponses de l'API, démonstration, fichiers générés | `api:{joueurs,teams,selections}/**`, `apps/api/openapi.yaml`, `src/api/schema.d.ts` ; jeux d'essai et contrôle du contrat seulement : `src/api/{selections,annuaires,fiche-joueur,fiche-team}.test.ts`, `src/app/[langue]/(site)/selections/**/*.test.tsx` |
| `2-noms-fiches` | 1 | complet | Nom sur le profil, l'annuaire et les teams ; libellé de la recherche ; description du profil | `src/composants/{Card,PlayerDirectory,ProfileHeader,Roster,HistoryTable}/**`, leurs démonstrations, tests `e2e/tests/demo/` et fiches `docs/composants/` ; `src/api/{annuaires,fiche-joueur,fiche-team}*.ts`, `src/i18n/dictionnaires/{annuaires,cartes,fiche-joueur,fiche-team}.*`, `src/app/[langue]/(site)/{joueurs,teams}/**`, `src/styles/**`, `e2e/tests/{joueurs,joueur,teams,team}.spec.ts` |
| `3-noms-selections` | 1 | complet | Nom dans l'effectif d'une sélection | `src/app/[langue]/(site)/selections/**`, `e2e/tests/{selection,selections}.spec.ts` |
| `4-confidentialite` | | complet | Politique de confidentialité 0.3 | `api:legal/**`, `e2e/tests/legal.spec.ts` |

### Contrats entre lots

```python
# 1 : apps/joueurs/models.py ; vides ensemble ou remplis ensemble ; vides si « mineur » (deux contraintes de la base)
Joueur.prenom: str   # 60 caractères au plus
Joueur.nom: str      # 60 caractères au plus
Joueur.nom_complet   # propriété : « Prénom Nom », ou None
# 1 : apps/joueurs/services.py : DonneesJoueur gagne prenom: str = "" et nom: str = ""
# 1 : apps/selections/services.py : SelectionRefusee, message citant le pseudo, avant toute écriture
# 1 : apps/selections/mineurs.py : RegleMineurs décide seule des noms d'une sélection ; même condition que profils_liables
```

```ts
// 1 ; consommés par 2 et 3. null : absent ou retenu, sans dire lequel
LigneJoueur.nom: string | null;            // GET /api/v1/joueurs
FicheJoueur.nom: string | null;            // GET /api/v1/joueurs/{slug}
JoueurCite.nom: string | null;             // GET /api/v1/teams/{slug} : effectif et passages
Selection.effectif[].nom: string | null;   // GET /api/v1/selections/{slug} ; null pour TOUS dès qu'un joueur est retenu
```

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 2 | Champ `nom` des joueurs et des teams ; types écrits à la main | Successifs ; le 1 met `nom` de côté dans les trois tests de contrat, le 2 l'ajoute à ses types et rétablit le contrôle complet |
| 1 | 3 | Champ `nom` d'une ligne d'effectif ; type tiré du schéma ; tests des pages des sélections | Successifs ; le 1 n'y adapte que les jeux d'essai |
| 1 | 2, 3 | Démonstration : « Rodrigue Ahouansou », joueur sans nom, nom très long, homonymes | Au 1 seul ; ses constantes sont citées par les tests navigateur |
| 2 | 3 | `src/styles/**` | Au 2 seul ; un token manquant au 3 se signale |
| 4 | tous | Documents légaux | Aucun fichier commun |

### Arbitrages

- **Palmarès, fil d'Ariane, lien court** : pseudo seul (§ 6) ; `joueur_du_resultat` ne change pas.
- **Tests de contrat** : `{annuaires,fiche-joueur,fiche-team}.test.ts` comparent les types écrits à la main au schéma, dans les deux sens. Le lot 1 y
  ignore `nom` le temps que le lot 2 l'ajoute : sans cela, `make typecheck` serait rouge sur le lot 1.
- **Profil à 375 px** : nom et département sur la même ligne, séparés par « · », comme l'écran 3b.
- **Démonstration** : `Reine_CR` et `Ablawa` ont un nom, que la sélection `clash-royale-feminin` ne montre pas à cause de Lys, mineure.
- **Tests navigateur complets** : laissés à la CI de chaque PR ; en local, chaque lot joue les fichiers qu'il touche.
