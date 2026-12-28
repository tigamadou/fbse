# Spec 6a : Administration, socle et contenus

Statut : validée par le porteur le 2026-12-28.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), la [2a](2026-12-23-2a-accueil-actualites.md) (format des articles), la [2b](2026-12-24-2b-federation.md), la [2c](2026-12-24-2c-pages-legales-404.md)
et la [5a](2026-12-28-5a-comptes.md) (comptes). Fiche du kit : [A](../../kit/lots/A-admin.md). **[décidé]** : choix du porteur. **[à confirmer]** : proposition qui change le produit. Le reste est proposé.

## 1. But

Que la fédération fasse vivre son site sans développeur : écrire, publier, corriger, régler.

**Réussi si** : une personne formée en une heure publie un article illustré ; personne ne voit ni ne fait plus que son rôle ; on sait toujours qui a changé quoi.

**Échec même si tout fonctionne** : un compte volé qui ouvre tout ; un texte perdu ; un réglage qui casse les affiches déjà imprimées.

## 2. Périmètre

**Dedans** : accès et invitations, double vérification, rôles et permissions, habillage du panel, paramètres, e-mail SMTP, jeux, actualités et éditeur, contenus de la fédération, sélections, partenaires, textes légaux, médias,
enregistrement du journal.

**Dehors**

| Sujet | Où |
|---|---|
| Tournois, matchs, circuits, joueurs, teams, lieux, communautés, associations, « À traiter », tableau de bord, écran du journal | 6b |
| Sauvegardes | 8 ; l'onglet Maintenance ne les montre qu'alors |
| Accès pour des organisateurs extérieurs | Hors v1 **[décidé]** : l'équipe de la fédération saisit tout |
| Créer librement de nouvelles pages | Hors v1 : « Pages » modifie celles qui existent |

## 3. Approches étudiées

| Éditeur | Compromis | Choix |
|---|---|---|
| **Éditeur visuel par blocs fondé sur Tiptap** | Ce qu'on voit est ce qui est publié ; reconnu, accessible ; à limiter aux blocs de la 2a | **Proposée** (« par bloc, avec un éditeur WYSIWYG » **[décidé]**) |
| Un formulaire par bloc | Simple et sûr ; pas ce qui est demandé | Écartée |
| Service d'édition externe | Riche ; payant, contenus chez un tiers | Écartée |

| Place du panel | Compromis | Choix |
|---|---|---|
| **Dans le site, sous `/admin`** | Composants et connexion partagés ; doit rester séparé du code public | **Proposée** |
| Application à part | Isolation ; tout en double | Écartée |

## 4. Quand les sources se contredisent

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| « Le super administrateur a tous les droits » | Les textes légaux réservent les signalements à la commission de discipline | Droit nominatif à part, que le super administrateur n'a pas d'office (§ 6) |
| SMS et WhatsApp | Canaux et tableau des messages | Retirés **[décidé]** ; la chaîne WhatsApp des réseaux sociaux reste |
| Expéditeur seul | Aucun réglage SMTP dessiné | Champs SMTP et message d'essai ajoutés |
| Nom de domaine modifiable | Les QR imprimés en dépendent | Affiché, non modifiable |
| Départements modifiables | Les douze sont fixés par la loi et par le code | Affichés, non modifiables |
| Anglais désactivable | Pages, liens et textes anglais existent déjà | Non modifiable en v1 |
| Données publiques et signature des mineurs | Réglables | Non réglables (5a) ; seuls les âges le sont, vers le haut |
| Sigle, logo SVG | Modifiables | Sigle affiché, non modifiable ; logo en PNG ou WebP : un SVG peut contenir du code |
| « Vérification du pseudo en direct » | Interrupteur | Retiré : toujours active |
| « Horaire de match, appel au poste » | Message prévu | Retiré : e-mail seul canal, trop lent pour cela |
| Ordre du carrousel | Réordonnable | Par date, cinq articles (2a) |
| « Vider le cache » | Zone sensible | Gardé, sans mot « sensible » : sans effet sur les données |
| Desktop 1440 px seulement | Le terrain se fait au téléphone | Tout le panel utilisable dès 375 px ; menu repliable |

## 5. Accès

- **Mêmes comptes que le site**, avec un rôle en plus. Un administrateur n'a pas besoin d'un profil de joueur.
- **Invitation** par e-mail, valable 7 jours, un rôle choisi. Le premier super administrateur est créé par une commande `make` sur le serveur, avec un lien, jamais un mot de passe.
- **Double vérification obligatoire par un code envoyé par e-mail** **[décidé]**, à chaque connexion au panel : six chiffres, valable 10 minutes, une seule fois, cinq essais, renvoi limité. Sans lui, aucun écran du panel. Google et
  Discord ne dispensent pas de cette étape. Pas d'application d'authentification pour l'instant.
- **Si les e-mails ne partent plus** (SMTP pas encore réglé ou en panne), une commande `make` sur le serveur donne à un super administrateur un lien d'accès valable une fois ; elle est inscrite au journal.
- **Limite connue** : qui tient la boîte e-mail d'un administrateur peut changer son mot de passe et recevoir le code. Une application pourra s'ajouter plus tard sans refaire l'accès.
- Session du panel : 12 heures, fermée après 2 heures sans activité ; la saisie en cours est gardée. Mot de passe redemandé pour les administrateurs, le SMTP et les droits.
- **Retirer ou suspendre** coupe l'accès à la requête suivante. On ne peut ni se retirer soi-même, ni retirer le dernier super administrateur.
- `/admin` : jamais indexé, jamais en cache ; une personne sans rôle reçoit la 404.

## 6. Rôles et permissions

Quatre rôles, ceux de la maquette ; on ne peut pas en créer. Les cases sont modifiables, sauf celles du super administrateur.

| Permission | Super admin | Modérateur | Organisateur | Rédacteur |
|---|---|---|---|---|
| Tournois, circuits, tirages, inscriptions, lieux | ✓ | | ✓ | |
| Résultats | ✓ | ✓ | ✓ | |
| **Accueil d'un tournoi** : pointer, ajouter un joueur, « Majeur, pièce vérifiée », confirmer un e-mail sur place, QR de réclamation | ✓ | ✓ | ✓ | |
| Relevé du classement, barème | ✓ | | | |
| Joueurs, teams, communautés, associations | ✓ | ✓ | | |
| Réclamations de profil | ✓ | ✓ | | |
| Contrôle des liens de communautés | ✓ | ✓ | | |
| Tâches en échec | ✓ | | | |
| Date de naissance et accord d'un mineur, e-mail d'un compte | ✓ | ✓ | | |
| Messages de contact (hors signalements) | ✓ | ✓ | | |
| Actualités, médias, partenaires, sélections, pages de la fédération | ✓ | | | ✓ |
| Jeux, paramètres, textes légaux | ✓ | | | |
| Administrateurs et rôles, journal complet | ✓ | | | |

- **Importer une image** suit le droit de modifier la fiche qui l'emploie ; la médiathèque entière reste au rédacteur.
- **Signalements** : droit nominatif « Commission de discipline », hors tableau, donné personne par personne par un super administrateur, **jamais à soi-même**. Ceux qui l'ont et tous les super administrateurs
  reçoivent un e-mail à chaque changement de cette liste. Commission vide : tous les super administrateurs sont prévenus, sans savoir si un signalement attend.
- **Rien n'en trahit l'existence** : l'avis d'un signalement part aux seuls membres de la commission, jamais à l'adresse par défaut du contact ; ses entrées de journal et ses e-mails en échec ne sont visibles que d'elle.
- **C'est l'API qui refuse** ; le menu cache seulement ce qui est interdit. Un organisateur voit d'un mineur ce qu'il faut pour l'accueillir : « accord reçu » ou « pas d'accord », jamais la date ni l'e-mail du responsable.

## 7. Règles communes aux écrans

Les maquettes ne dessinent que le menu, le tableau de bord et les paramètres. Tous les autres écrans suivent **deux gabarits**, construits d'abord :

- **Liste** : titre, « + Créer », recherche, filtres, tableau (cartes sous 768 px), 50 par page, état vide.
- **Fiche** : sections, champs français et anglais côte à côte, aperçu, barre « Modifications non enregistrées » avec Annuler et Enregistrer, dernière modification et son auteur.

Et :

- Enregistrer n'est actif qu'après une modification ; quitter avec des modifications avertit. Les erreurs sont près du champ et résumées en haut.
- **Deux personnes sur la même fiche** : la seconde est prévenue, voit les différences, choisit ; rien n'est écrasé en silence.
- **Pas de suppression** de ce qui a été public : on retire ou dépublie. Un brouillon jamais publié se supprime après confirmation.
- Les écrans appellent les services Django déjà écrits ; aucune règle n'est recopiée dans l'interface.
- Une publication est visible sur le site en moins d'une minute.
- **Le panel est en français seulement [décidé]** ; les contenus restent dans les deux langues. Il demande JavaScript.
- **Poids** : aucun plafond pour les pages du panel **[décidé]** ; elles n'ont pas de fichier dans `apps/web/poids/`. Les plafonds publics ne changent pas, et aucun code du panel n'entre dans une page publique.

## 8. Contenus

| Écran | Ce qu'on y fait |
|---|---|
| **Actualités** | Écrire, enregistrer en brouillon, voir l'aperçu, publier, programmer une date, retirer, mettre en vedette, lier un tournoi |
| **Médias** | Importer (JPG, PNG, WebP, 10 Mo ; contenu réel vérifié, données de position retirées), description obligatoire, crédit, droits « acquis » à cocher, où l'image sert ; suppression seulement si elle ne sert nulle part |
| **Pages** | Dates clés, bureau, commissions, ligues, mandat, questions fréquentes, textes officiels (PDF ou XLSX, 20 Mo, macros refusées, comme en 2b ; famille, date, remplacement) |
| **Textes légaux** | Rédiger une version (paragraphes et listes seulement, 2c), comparer à la précédente, publier ; une version publiée ne se modifie pas (2c) |
| **Sélections, partenaires** | Effectif, staff, méthode, échéances, résultats ; niveau, logo, ordre |
| **Jeux officiels** | Fiche de la 3a, images, règlement, individuel ou en équipe, activer, ordonner |

- **Éditeur** : exactement les blocs et mises en forme de la 2a, ni plus ni moins ; un collage depuis Word ou le web est nettoyé. L'API vérifie de nouveau tout ce qu'elle reçoit.
- **Enregistrement automatique** du brouillon toutes les 30 secondes et à la perte de connexion, sur l'appareil puis sur le serveur. Les dix dernières versions d'un article se restaurent.
- **Aperçu**, pour les actualités seulement : la vraie page du site, par un lien d'une heure réservé aux administrateurs, en français et en anglais, aux tailles téléphone et ordinateur.
- **Traduction** : chaque liste montre ce qui manque en anglais. Aucune traduction automatique.
- **Envoi des fichiers** : du navigateur directement vers l'API, sans passer par une action de Next.js, qui refuse au-delà de 1 Mo ; progression, reprise après échec, message clair au-delà de la limite.
- **Champs bornés** : chaque champ affiche et impose la longueur que son composant public accepte.
- **Photo retirée** : le fichier est effacé du stockage public, pas seulement de la page ; marquer un joueur mineur efface sa photo.
- **Personnes** : ajouter un joueur mineur à une sélection rappelle ce qui sera public.

## 9. Paramètres

Écran de la maquette, onglets : Général et identité, Utilisateurs et rôles, Compétitions, Inscriptions et mineurs, E-mails, Maintenance.

- **Identité** : nom, slogan, année, logo ; le sigle « FBSE » en texte reste employé sans logo, et dans les QR. **Coordonnées, réseaux, destinataires** du contact par objet.
- **Compétitions** : barème national, coefficient des tournois homologués, seuil de participants, catégories ouvertes. Changer le barème montre qui monte et descend, puis s'applique au relevé suivant (4c).
- **Inscriptions** : ouvrir ou fermer la création de compte, l'inscription par QR et les réclamations ; âges, jamais sous 13 et 18 ans ; pseudos interdits. Fermer ne touche pas les comptes existants.
- **E-mails** : serveur, port, chiffrement (aucun, STARTTLS, TLS), identifiant, mot de passe, expéditeur, adresse de réponse. **« Envoyer un essai »** à l'adresse choisie, avant d'enregistrer, par la même file, résultat clair. Le mot de passe est chiffré en base, jamais réaffiché. Interrupteur par message
  facultatif ; ceux de sécurité et d'accord parental ne se coupent pas. En local, Mailpit reste employé quoi qu'on règle.
- **Maintenance** : message en deux langues ; le site public répond 503 avec ce message ; le panel, la connexion et les QR (qui montrent le message) continuent. « Vider le cache ».
  **Accès pilote** : un lien, révocable, qui laisse ses porteurs utiliser tout le site pendant la maintenance ; il sert à la spec 8. Une adresse de santé répond toujours normalement aux outils de surveillance. **Une base neuve
  de production démarre en maintenance.**

Un réglage absent ou illisible prend sa valeur par défaut : le site ne tombe jamais pour un paramètre.

## 10. Journal

Toute écriture du panel enregistre : qui, quand, quoi, l'objet, les champs changés avec avant et après. **Jamais** de mot de passe, de jeton, de contenu de signalement ni de donnée d'un mineur : seulement « modifié ». Le journal ne se modifie ni ne
s'efface depuis le panel ; gardé 24 mois **[décidé]**. Connexions, échecs et changements de droits y figurent. Écriture et journal réussissent ou échouent ensemble.

## 11. API

Sous `/api/v1/admin/…`, une famille par domaine, dans l'app Django du domaine. Permission déclarée sur chaque route ; un test échoue si une route admin n'en déclare pas. Protection contre les requêtes forgées, limites d'abus à la connexion.

## 12. Textes légaux

Confidentialité, nouvelle version provisoire : les administrateurs qui accèdent aux données, le journal de leurs actions et sa durée. Destinataires : le service d'envoi des e-mails, nommé en spec 8.

## 13. Données de démonstration

Un compte par rôle, un membre de la commission, un invité, un suspendu, les codes de connexion se lisent dans Mailpit ; un article dans chaque état ; une version légale en brouillon ; un journal de deux semaines.

## 14. Critères d'acceptation

**Accès**
- [ ] Chaque route admin est essayée avec chaque rôle, sans rôle et sans connexion : seules les cases du tableau passent. Une case décochée agit à la requête suivante.
- [ ] Le super administrateur sans droit nominatif ne lit aucun signalement, ni par l'écran, ni par l'API, ni par le journal.
- [ ] Un super administrateur ne peut pas se nommer à la commission.
- [ ] Sans code reçu par e-mail : aucun écran ni route. Code déjà employé, périmé ou sixième essai : refusé. Lien de secours : une seule fois, et au journal. Dernier super administrateur : protégé.

**Contenus**
- [ ] Écrire un article avec chaque bloc, l'illustrer, le voir en aperçu, le publier, le corriger, le retirer ; la page publique est identique à l'aperçu.
- [ ] Collage de Word, balise `script`, lien `javascript:`, faux PDF, faux JPG : nettoyés ou refusés, par l'écran et par l'API.
- [ ] Coupure du réseau et fermeture du navigateur pendant l'écriture : au plus 30 secondes perdues. Deux auteurs : rien d'écrasé.
- [ ] Chaque contenu des specs 2a à 3a se crée et se modifie sans `make demo` ni commande.

**Paramètres**
- [ ] Enregistrer actif seulement après modification ; annuler restaure. Essai SMTP réussi, refusé, injoignable : trois messages. Mot de passe absent des réponses et des journaux.
- [ ] Maintenance : site en 503, panel ouvert. Barème changé : aucun relevé passé modifié.

**Ensemble**
- [ ] Conforme aux captures à 1440 px ; utilisable à 375, 768, 1024 et 1920 px, au clavier et au lecteur d'écran, éditeur compris (WCAG 2.1 AA).
- [ ] Le poids des pages publiques n'augmente pas ; `make poids` et `ci-ok` verts ; 100 % du code modifié couvert.

## 15. À fournir par le porteur avant la mise en ligne

Liste des administrateurs et leur rôle ; membres de la commission de discipline ; identifiants SMTP ; logo, s'il en existe un.

## 16. Laissé au constructeur

Détail visuel des écrans non dessinés dans le respect des deux gabarits, extensions de l'éditeur, chiffrement des secrets, stockage des versions. Mission large : le socle et les gabarits forment les premiers lots, puis un lot par domaine.

## 17. Organisation du travail

Mission devteam `administration`, branche `feature/administration`, partie de `develop` **après la fusion de la 5b**. Plans : [docs/superpowers/plans/administration/](../plans/administration/README.md).
Vingt lots, confrontés au code réel avant le lancement.

```
1 → 2 → 5 (2) → 6 (3, 5) → 7 (6, 19) → 8 (7)          1 → 3 → 19 (1, 3)          4 (2, 17, 19)
9 → 20 → 11 (20)                                       10 (4, 5, 20) → 15 (10), 16 (4, 5, 10)
12 (6, 10, 11), 13 (7, 10, 11), 14 (8, 10) → 18 (tous)
```

Les lots 1, 9 et 17 démarrent ensemble.

### Lots

Conventions de la 5a (§ 16). Les composants du panel vont dans `src/composants/admin/<Nom>/`, leur démonstration sous `/demo/composants/admin/` ; aucune page publique ne les importe, un test le prouve.

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-acces` | | api | App `administration` : rôles, permissions, invitations, code par e-mail, session du panel, lien de secours, commission, journal ; base commune des routes du panel | `api:administration/**`, `api:comptes/**`, `/Makefile`, `/make/**` hors `devteam.mk` |
| `2-parametres` | 1 | api | App `parametres` : réglages, SMTP chiffré, messages facultatifs, maintenance, accès pilote ; branchement dans le contact, les comptes, les inscriptions et le classement | `api:parametres/**`, `api:{courriel,contact,comptes,accords,inscriptions,classements,avis}/**` hors `demo*.py`, `/apps/api/config/settings.py` |
| `3-contenus` | 1 | api | Versions d'un article, publication programmée, médias, retrait d'un fichier | `api:{actualites,images}/**` hors `demo*.py`, `serializers.py`, `views.py`, `urls.py` |
| `19-contenus-federation` | 1, 3 | api | Services des textes, de l'institution, des sélections, des partenaires, des jeux et des versions légales | `api:{federation,textes,legal,selections,partenaires,jeux,associations}/**`, mêmes exclusions, et hors `api:legal/contenus/**` |
| `4-demonstration` | 2, 17, 19 | complet | Données du § 13 | `api:{administration,parametres,actualites,legal,comptes}/demo*.py`, leurs tests, `api:chiffres/tests/test_chargement.py`, `e2e/tests/{accueil,actualites}.spec.ts`, `/docs/comptes-de-demonstration.md` |
| `5-api-acces` | 2 | complet | Entrée, code, moi, administrateurs, rôles, paramètres, essai SMTP, maintenance | `api:{administration,parametres}/{serializers,views,urls}.py` et leurs `tests/test_api*.py`, fichiers générés |
| `6-api-articles` | 3, 5 | complet | Actualités, versions, aperçu, médias, envoi de fichiers | `api:{actualites,images}/admin/**`, fichiers générés |
| `7-api-pages` | 6, 19 | complet | Pages de la fédération, textes officiels, textes légaux | `api:{federation,textes,legal}/admin/**`, fichiers générés |
| `8-api-fiches` | 7 | complet | Sélections, partenaires, jeux | `api:{selections,partenaires,jeux}/admin/**`, fichiers générés |
| `9-gabarits` | | complet | Gabarit de liste, menu, confirmation ; relais vers l'API du panel ; tokens | Liste dans le plan, `src/api/admin/{client,types}*.ts`, `src/i18n/dictionnaires/admin.*`, `src/styles/**` |
| `20-saisie` | 9 | complet | Gabarit de fiche : champs, barre d'enregistrement, conflit, envoi de fichiers, choix d'image | Liste dans le plan |
| `10-habillage` | 4, 5, 20 | complet | Groupe `(admin)`, entrée et code, menu selon les droits, administrateurs et rôles | `src/app/(admin)/**` hors les dossiers des lots 12 à 15, `src/proxy.ts`, `src/api/admin/acces*.ts`, `e2e/tests/admin/{acces,roles}.spec.ts` |
| `11-editeur` | 20 | complet | `Editor` : blocs de la 2a, collage nettoyé, enregistrement automatique | `src/composants/admin/Editor/**`, `/apps/web/package.json`, `/apps/web/package-lock.json` |
| `12-ecrans-articles` | 6, 10, 11 | complet | Actualités, aperçu, médias | `src/app/(admin)/admin/{actualites,medias}/**`, `src/app/[langue]/(site)/actualites/**`, `src/api/admin/{articles,medias}*.ts`, `e2e/tests/admin/{actualites,medias}.spec.ts` |
| `13-ecrans-pages` | 7, 10, 11 | complet | Pages, textes officiels, textes légaux | `src/app/(admin)/admin/{pages,textes-legaux}/**`, `src/api/admin/{pages,textes}*.ts`, `e2e/tests/admin/{pages,textes-legaux}.spec.ts` |
| `14-ecrans-fiches` | 8, 10 | complet | Sélections, partenaires, jeux | `src/app/(admin)/admin/{selections,partenaires,jeux}/**`, `src/api/admin/fiches*.ts`, `e2e/tests/admin/{selections,partenaires,jeux}.spec.ts` |
| `15-ecrans-parametres` | 10 | complet | Paramètres du § 9 | `src/app/(admin)/admin/parametres/**`, `src/api/admin/parametres*.ts`, `e2e/tests/admin/parametres.spec.ts` |
| `16-maintenance` | 4, 5, 10 | complet | Site en 503, accès pilote, inscriptions fermées, logo et coordonnées lus dans les paramètres | `src/proxy*.ts` (après 10), `src/fiches/**`, `src/app/[langue]/(nu)/maintenance/**`, `src/composants/{SiteHeader,SiteFooter}/**`, `api:noyau/{sante,views}.py` et leurs tests, `/docker/Caddyfile`, `e2e/tests/maintenance.spec.ts` |
| `17-textes-legaux` | | complet | Version du § 12 | `api:legal/contenus/**`, `api:legal/demo.py`, `e2e/tests/legal.spec.ts` |
| `18-ouverture` | tous | complet | Preuve de chaque critère du § 14, droits par route et par rôle, poids public inchangé, parcours | `src/app/(admin)/**`, `src/composants/admin/**`, `src/api/admin/**`, `src/app/[langue]/(site)/compte/**`, `e2e/tests/**`, `/docs/administration.md`, `docs/superpowers/specs/README.md` |

### Contrats entre lots

```python
# 1 : apps/administration/droits.py
class Permission(TextChoices): TOURNOIS, RESULTATS, ACCUEIL, RELEVES, BASE, RECLAMATIONS, LIENS, TACHES, MINEURS, MESSAGES, CONTENUS, JEUX, PARAMETRES, ADMINISTRATEURS     # une par ligne du § 6
def autorise(utilisateur: Utilisateur, permission: Permission) -> bool: ...      # lu en base à chaque requête
def commission(utilisateur: Utilisateur) -> bool: ...                            # droit nominatif, jamais déduit d'un rôle
# 1 : apps/administration/routes.py : class VueAdmin(APIView): permission: Permission | Sequence[Permission] ; sans « permission » déclarée, le démarrage échoue ;
#     non connecté, sans rôle, sans code validé ou suspendu : 404 ; rôle insuffisant : 403
# 1 : apps/administration/journal.py : inscrire(auteur, action: str, objet: Model, avant: Mapping, apres: Mapping, *, reserve: bool = False) -> None ; atomique avec l'écriture ;
#     CHAMPS_SECRETS et CHAMPS_MINEURS remplacés par « modifié » ; reserve : visible de la commission seule ; table refusant modification et suppression, hors purge à 24 mois
# 1 : apps/administration/ecriture.py : enregistrer(vue, objet, version: str, ecrire: Callable[[], T]) -> T ; version périmée : Conflit(409) porte la valeur actuelle ; journal compris
# 1 : make admin-premier COURRIEL=… ; make admin-secours COURRIEL=…
# 2 : apps/parametres/lecture.py : lire() -> Parametres (dataclass figée ; valeur par défaut pour tout champ absent ou illisible) ; en cache, vidé à l'écriture ; maintenance() ; pilote(jeton) -> bool
# 2 : apps/parametres/services.py : modifier(section: str, donnees, par) ; essayer_smtp(donnees, vers) -> Resultat ; apercu_bareme(donnees) -> list[Mouvement]
# 3 : images.services : importer(fichier, *, description_fr, description_en, credit, droits: bool) -> Image ; usages(image) -> list[Usage] ; supprimer(image) refuse si employée
#     actualites.services : enregistrer_brouillon, versions(article), restaurer(article, version), programmer(article, le) ; apercu.creer(objet) -> jeton d'une heure
```

```ts
// Routes sous /api/v1/admin ; no-store ; CSRF ; 422 { champs } ; 409 { actuel, auteur, le } ; écriture : en-tête If-Match, version de la fiche lue
type Moi = { nom: string; courriel: string; role: 'super-admin' | 'moderateur' | 'organisateur' | 'redacteur'; permissions: string[]; commission: boolean };
type ListeAdmin<T> = Page & { lignes: T[] };                          // ?q=&etat=&page= ; par 50
type FicheAdmin<T> = { valeurs: T; version: string; modifie: { par: string | null; le: string } | null; bornes: Record<string, number>; anglais_manquant: string[] };
// 5 : /entree/code (POST), /entree/verification (POST { code }), /moi, /administrateurs, /administrateurs/{id}, /roles, /parametres/{section}, /parametres/courriel/essai, /cache (DELETE)
// 6 : /articles, /articles/{id}, …/versions, …/publication, …/apercu ; /medias, /medias/{id} ; envoi multipart direct du navigateur vers l'API, progression par le navigateur
// 7 : /pages/{cle}, /documents, /textes-legaux, /textes-legaux/{cle}/brouillon, …/publication ; 8 : /selections, /partenaires, /jeux, chacun avec /{id}

// 9
export function AdminList<T>(p: { titre: string; creer?: string; colonnes: Colonne<T>[]; lignes: T[]; filtres: Filtre[]; page: Page }): ReactNode;
export function RecordForm(p: { fiche: FicheAdmin<object>; enregistrer: (valeurs: object, version: string) => Promise<ResultatEcriture>; children: ReactNode }): ReactNode;   // garde, conflit, barre
export function BilingualField(p: { nom: string; libelle: string; borne: number; multiligne?: boolean }): ReactNode;
export function MediaPicker, FileUpload, ConfirmDialog, SortableList, AdminMenu, StatusTag …          // une fiche par composant
// 11
export function Editor(p: { initial: Bloc[]; onChange: (blocs: Bloc[]) => void; choisirImage: () => Promise<ImageChoisie | null> }): ReactNode;   // Bloc : contrat de la 2a, inchangé
```

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | tous | Droits, journal, écriture | Successifs |
| 2 | 3 | Services des domaines | Ensemble, sans app commune |
| 2 | 5 | `administration`, `parametres` | Successifs : le 5 attend le 2 |
| 3 | 6, 7, 8 | Services ; dossiers `admin/` | Successifs ; un domaine par lot |
| 19 | 17 | `api:legal/**` | Contenus au 17, services au 19 ; aucune migration au 17 |
| 5 à 8 | tous | Fichiers générés | Un seul actif à la fois |
| 9 | 10 à 15 | Gabarits, menu | Successifs ; figés ensuite, un défaut se signale |
| 10 | 12 à 16 | Groupe `(admin)`, `proxy.ts` | Un dossier par lot ; `proxy.ts` au 16 après le 10 |
| 11 | 12, 13 | `Editor` | Successifs ; les textes légaux emploient le même éditeur, réduit aux paragraphes et listes |

### Arbitrages

Rendus au découpage, le 2026-12-28 :

- **Menu** : le lot 9 le construit entier, entrées de la 6b comprises ; la liste des écrans livrés est au lot 10 ; une entrée sans écran livré est absente, comme sur le site public.
- **Aperçu** : la vraie page publique, ouverte par un jeton d'une heure ; elle est alors `no-store` et `noindex`.
- **Écriture atomique** : une route du panel qui écrit sans journal fait échouer un test.
- **Poids** : un test compare le JavaScript des pages publiques avant et après ; aucun fichier dans `poids/` pour le panel.
- **`/admin`** n'a pas de préfixe de langue ; `/en/admin` donne la 404.
- **Barème** : l'onglet Compétitions crée une version de `classements.Bareme` (4c), jamais une modification.

Rendus à la relecture croisée des plans (détail dans « Arbitrages reçus » de chaque plan, qui prime sur les contrats ci-dessus) :

- **Scissions** : les contenus de la fédération quittent le lot 3 pour le lot 19 ; la fiche quitte le lot 9 pour le lot 20.
- **Entrée** : `/entree`, `/entree/lien/lecture` et `/entree/lien` s'ajoutent (invitation, premier administrateur, secours). Mot de passe redemandé : champ `mot_de_passe_actuel` dans l'écriture.
- **Rôles** : un super administrateur seul donne un rôle, change les cases ou nomme la commission. À confirmer par le porteur.
- **Version d'une fiche** : empreinte de ses valeurs ; sans `If-Match`, 428 ; le 409 rend la fiche entière.
- **Coordonnées** : dans les paramètres seulement, plus dans « Pages ».
- **Médiathèque** : une photo de joueur n'y paraît jamais.
- **Aperçu** : actualités seulement en 6a, sur `/actualites/apercu/<jeton>`. À confirmer par le porteur.
- **Suppression** : les lignes d'une page (dates clés, bureau, commissions, échéances, résultats) se suppriment, avec confirmation et journal ; un partenaire se retire.
- **Textes légaux** : le dépôt numérote en 0.x, le panel à partir de 1.0.
- **SMTP** : changer de serveur exige de ressaisir le mot de passe ; en cas d'échec, l'envoi repart par le serveur du déploiement.
- **Maintenance** : ouverte par défaut, fermée par une valeur écrite sur une base neuve de production ; les lectures directes de l'API ne sont pas fermées.
- **Action à risque** : une ligne de `compose.apps.yml` au lot 16, à accorder au lancement.
