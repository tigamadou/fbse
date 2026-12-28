# Écrans des paramètres — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : sous `/admin/parametres`, un super administrateur règle l'identité, les compétitions, les inscriptions, les
e-mails et la maintenance, sans revoir un secret ni déclencher par mégarde un effet visible du public.

**Architecture** : une coque avec un sous-menu de liens, puis une page serveur par onglet : elle lit
`/parametres/{section}` et donne un `FicheAdmin` à `RecordForm` (un onglet = une section = un `If-Match` = un
« Enregistrer »). Les écritures sont des actions serveur ; seul le logo part du navigateur vers l'API. Aucune règle n'est
recopiée : l'API refuse, l'écran borne et explique.

**Stack** : Next.js (composants serveur, composants client pour les interactions), SCSS et BEM, Vitest avec fausse API
`node:http`, Playwright.

**Spec** : `docs/superpowers/specs/2026-12-28-6a-administration-socle-contenus.md` (§ 9 ; § 5, 6, 7 ; § 17 « Organisation
du travail », qui fait autorité). Plan de la mission `administration`, lot `15-ecrans-parametres` sur 18.

**Critères du § 14** : Paramètres (Enregistrer et Annuler ; trois messages d'essai SMTP ; mot de passe absent des
réponses ; relevés passés intacts, dit à l'écran) ; Ensemble (1440 px, 375 à 1920, clavier, lecteur d'écran) ; Accès.

## Exécution

- **Mission** : `administration` · **Issue** : à compléter au lancement
- **Branche** : `feature/administration-15-ecrans-parametres` · **Base** : `feature/administration` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `10-habillage`.
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche sur la branche du lot : une ligne, Conventional Commits en français,
  sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit sans demande. Jamais sur
  `develop`, `main` ou `feature/administration` ; ni `--force` ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Lectures, écritures et coque des onglets · `feature/administration-15-ecrans-parametres`
- [ ] **Tâche 2** Général et identité
- [ ] **Tâche 3** Compétitions et conséquence d'un barème
- [ ] **Tâche 4** Inscriptions et mineurs
- [ ] **Tâche 5** E-mails, mot de passe SMTP et essai
- [ ] **Tâche 6** Maintenance, accès pilote et cache
- [ ] **Tâche 7** Parcours de bout en bout et contrôle visuel
- [ ] **Tâche 8** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **après tests verts** ; interruption : noter sous `> Reprise :`
l'étape, les fichiers et la suite.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Accès pilote : l'API rend `{ jeton }` ; l'écran montre `<site>/pilote/<jeton>`. `{ lien }` n'existe pas.
- Mot de passe redemandé : champ `mot_de_passe_actuel` dans l'écriture, partout. Aucune route de reconfirmation.
- Coordonnées, réseaux et destinataires : section `identite` des paramètres seule (lots 2, 5 et 15).
- Menu : `ECRANS_LIVRES` vit au lot 10 (`admin/_menu/ecrans.ts`) ; le lot 18 l'étend. `AdminMenu` le reçoit et n'a aucune liste. Les e2e des lots 12 à 15 vont aux écrans par leur adresse.
- Connexion au panel : `e2e/outils/admin*.ts` (lot 10), session enregistrée par largeur et par rôle, sans fausse adresse IP ; compte `essai-…` du lot 4. Aucun test n'active la maintenance, ne ferme un réglage commun, ni ne fige un nombre public.
- « Utilisateurs et rôles » est un lien vers `/admin/administrateurs` (lot 10). L'essai SMTP peut rendre `sans-reponse`.

## Fichiers du lot (exclusifs)

Règle commune des nouveaux composants : sans objet, les composants propres à ces écrans restent dans
`parametres/_composants/` (dossier privé, non routé).

- `apps/web/src/app/(admin)/admin/parametres/**` [nouveau]
- `apps/web/src/api/admin/parametres*.ts` [nouveau]
- `apps/web/e2e/tests/admin/parametres.spec.ts` [nouveau]
- `docs/superpowers/plans/administration/15-ecrans-parametres.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `apps/web/src/composants/admin/**` (gabarits du lot 9 : un défaut se signale)
- `apps/web/src/api/admin/{client,types}*.ts`, `apps/web/src/api/schema.d.ts`, `apps/api/openapi.yaml`
- `apps/web/src/app/(admin)/**` hors `parametres/` (groupe, entrée, menu, administrateurs : lot 10)
- `apps/web/src/i18n/dictionnaires/admin.*`, `apps/web/src/styles/**`, `apps/web/src/config/site.ts`
- `apps/web/src/proxy.ts`, `apps/web/next.config.ts`, `apps/api/**`
- `design/source/Admin Parametres.dc.html`, `design/screens/A-admin/Admin Parametres.jpg`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

Non codé. Un nom différent s'adapte ; une capacité absente arrête la tâche et se signale.

- `RecordForm({ fiche, enregistrer, children })`, `ResultatEcriture` ; les valeurs en cours se lisent (essai SMTP, aperçu).
- `RecordForm` permet de **demander une confirmation avant d'écrire** et d'abandonner sans erreur, saisie gardée.
- `RecordForm` ne garde sur l'appareil **aucun champ de mot de passe** (session expirée : « la saisie est gardée »).
- `BilingualField`, `ConfirmDialog` (focus sur Annuler, contenu libre), `FileUpload`, `StatusTag`, `SortableList`.
- `FicheAdmin<T>`, erreurs 422 `{ champs }`, 409 `{ actuel, auteur, le }`, 429 : types et client du lot 9.
- `GET` et `PUT /parametres/{section}`, sections `identite`, `competitions`, `inscriptions`, `courriel`, `maintenance`.
- `POST /parametres/courriel/essai` → `{ issue: 'reussi' | 'refuse' | 'injoignable' }` ; `DELETE /cache`.
- `POST /parametres/competitions/apercu` (**absente du contrat**) → `{ mouvements: Mouvement[] }`, depuis
  `apercu_bareme` ; `Mouvement = { jeu: string; categorie: string; nom: string; avant: number | null; apres: number | null }`.
- `POST` et `DELETE /parametres/maintenance/pilote` (**absentes du contrat**) → `{ lien }`, montré une seule fois.
- `POST` et `DELETE /parametres/identite/logo` (**absentes du contrat** ; `/medias` est au lot 6, non attendu).
- Section `courriel` : `mot_de_passe_defini: boolean` en lecture ; `mot_de_passe` en écriture seule (absent ou vide =
  inchangé), `effacer_mot_de_passe` ; `messages: { cle, libelle, actif, obligatoire }[]`.
- Façon de redemander le mot de passe de l'administrateur (§ 5) : proposé `mot_de_passe_actuel` dans l'écriture et
  l'essai SMTP, refus en 422 sur ce champ.
- Route des administrateurs et rôles du lot 10 (supposée `/admin/administrateurs`).
- Aide e2e d'entrée au panel (compte de démonstration, code lu dans Mailpit) du lot 10, et identifiants du lot 4.
- `make test-cible` accepte un chemin avec parenthèses (`(admin)`).

## Contraintes globales

Test écrit d'abord, vu en échec ; aucun mock de la base ni de l'ORM ; fausse API `node:http` côté web ; ne jamais changer
le code de production pour faire passer un mauvais test ; 100 % du code modifié couvert ; ni `retry` ni attente fixe ;
`make` seulement. Panel en **français seul**, textes dans `parametres/textes.ts`, pas en dur dans les composants client.
Aucune page publique n'importe ce lot ; rien dans `apps/web/poids/`. Tokens seuls, BEM (`p-parametres`),
base à 375 px. Aucune dépendance npm, aucun réglage, aucune valeur secrète réelle dans les tests (dépôt public).

## Points de revue

1. **Mot de passe SMTP** : jamais dans le HTML servi, la charge RSC, un `defaultValue`, un stockage du navigateur, une
   URL, un message d'erreur, la vue de conflit ni un journal. Champ vidé après écriture réussie.
2. **Détournement du mot de passe enregistré** : serveur, port, chiffrement ou identifiant changé avec un champ vide
   enverrait l'ancien secret à un autre hôte. L'écran exige de le ressaisir (essai et écriture) ; l'API doit le refuser.
3. **Barème** : aucune écriture sans aperçu confirmé ; aperçu en échec = rien d'écrit.
4. **Maintenance** : jamais activée par un seul geste ni par la touche Entrée ; l'e2e ne l'active jamais sur la pile.
5. **Âges** : jamais sous 13 et 18, y compris champ vide, décimale ou valeur collée ; l'API reste juge.
6. **Signalements** : aucun destinataire « signalement » dans le formulaire (§ 6, avis à la commission seule).
7. **Erreurs** : des phrases, jamais un code, une trace ni la réponse brute du serveur SMTP.
8. **Deux personnes** : 409 montré par le gabarit, rien d'écrasé, y compris après un aperçu resté ouvert.

---

### Tâche 1 : lectures, écritures et coque des onglets

**Fichiers :**
- Créer : `api/admin/parametres.ts` ; `parametres/{layout.tsx,page.tsx,textes.ts,actions.ts,parametres.scss}` ;
  `parametres/_composants/Onglets.tsx`
- Test : à côté (`parametres.test.ts`, `actions.test.ts`, `Onglets.test.tsx`, `page.test.tsx`)

(Chemins relatifs à `apps/web/src/` et `apps/web/src/app/(admin)/admin/`, ici et plus bas.)

**Interfaces :**
- Consomme : client et types du lot 9, `schema.d.ts`, coque et garde d'accès du lot 10.
- Produit :

```ts
export type Section = 'identite' | 'competitions' | 'inscriptions' | 'courriel' | 'maintenance';
export function lireParametres<S extends Section>(section: S): Promise<FicheAdmin<Valeurs[S]>>;   // Valeurs : tiré du schéma
// actions.ts ('use server')
export async function enregistrerSection(section: Section, valeurs: object, version: string): Promise<ResultatEcriture>;
```

Onglets, chacun une adresse : « Général et identité », « Utilisateurs et rôles » (lien vers l'écran du lot 10),
« Compétitions », « Inscriptions et mineurs », « E-mails », « Maintenance ». `aria-current="page"` ; menu en liste
repliée sous 768 px. `/admin/parametres` renvoie vers `identite`.

- [ ] **Étape 1** : tests : `If-Match` porte la version ; 422 rend `champs`, 409 rend `actuel, auteur, le` ; panne ou
  réponse illisible : message « Enregistrement impossible, réessayez », saisie gardée ; 404 et 403 rendus comme le prévoit
  le lot 10 ; six onglets dans l'ordre, un seul courant ; redirection. Les voir échouer.
- [ ] **Étape 2** : implémenter ; commit `feat(web): pose les onglets des paramètres du panel`.

### Tâche 2 : général et identité

**Fichiers :** créer `parametres/identite/page.tsx`, `_composants/{Identite.tsx,Logo.tsx}` ; tests à côté.

**Interfaces :** consomme la tâche 1, `RecordForm`, `BilingualField`, `FileUpload`.

- Cartes : Identité (nom, slogan, année, logo), Coordonnées, Réseaux sociaux (vide = masqué ; adresses `https`),
  Destinataires du contact (une adresse par défaut, puis une par objet, **sans « Signalement »** ; vide = celle par défaut),
  Langues. Champs, langues et bornes tels que le schéma les sert.
- Lecture seule, avec la raison : sigle « FBSE » (employé sans logo et dans les QR), nom de domaine (QR imprimés),
  français et anglais (non désactivables). Ce ne sont pas des champs du formulaire.
- Logo : PNG ou WebP, **SVG refusé** avec la raison (un SVG peut contenir du code) ; envoi direct vers l'API avec
  progression et CSRF ; « Retirer » confirmé. Le logo s'enregistre à part et le dit.

- [ ] **Étape 1** : tests : champs par carte ; aucun champ de saisie pour sigle, domaine, langues ; aucun
  destinataire signalement même si l'API en sert un ; SVG et fichier trop lourd refusés sans requête ; refus de l'API
  affiché près du champ ; Enregistrer inactif sans modification, Annuler restaure.
- [ ] **Étape 2** : implémenter ; commit `feat(web): règle l'identité et les coordonnées depuis le panel`.

### Tâche 3 : compétitions et conséquence d'un barème

**Fichiers :** créer `parametres/competitions/page.tsx`, `_composants/{Competitions.tsx,ApercuBareme.tsx}` ; modifier
`actions.ts` ; tests à côté.

**Interfaces :** produit `apercevoirBareme(valeurs: object): Promise<{ ok: true; mouvements: Mouvement[] } | { ok: false; champs?: Record<string, string> }>`.

- Barème : une ligne par palier (« à partir de la place », points), ajout et retrait ; coefficient des tournois
  homologués (au-dessus de 0, au plus 1) ; seuil de participants (2 au moins) ; résultats comptés ; **motif obligatoire**
  dès que le barème change (`auteur_motif` de la 4c). Catégories ouvertes : interrupteurs. Départements : les douze, en
  lecture seule. Jeux officiels : lien vers l'écran des jeux, présent seulement s'il est livré.
- **Avant d'écrire**, si une valeur du barème a changé : aperçu, puis `ConfirmDialog` : pour chaque jeu et catégorie, qui
  monte, descend, entre ou sort (rang avant → après, en mots et flèche, pas en couleur seule) ; phrase « S'appliquera au
  prochain relevé. Les relevés déjà publiés ne changent pas. Calculé sur les résultats d'aujourd'hui. » Aucun mouvement :
  le dire, et confirmer quand même. Longue liste : totaux en tête, détail défilable au clavier.
- Catégories seules modifiées : pas d'aperçu.

- [ ] **Étape 1** : tests : barème changé → aperçu appelé, **aucun `PUT` avant confirmation** ; Annuler → aucun `PUT`,
  saisie gardée ; confirmer → un seul `PUT` avec les valeurs aperçues ; aperçu en échec ou 422 → message, aucun `PUT` ;
  catégorie seule → `PUT` direct ; montée, descente, entrée, sortie, aucun mouvement ; motif vide refusé ; double clic :
  une écriture.
- [ ] **Étape 2** : implémenter ; commit `feat(web): montre l'effet d'un barème avant de l'enregistrer`.

### Tâche 4 : inscriptions et mineurs

**Fichiers :** créer `parametres/inscriptions/page.tsx`, `_composants/Inscriptions.tsx` ; tests à côté.

- Interrupteurs : création de compte, inscription par QR, réclamation de profil (« Fermer ne touche pas les comptes
  existants »). Fermer l'un d'eux demande une confirmation à l'enregistrement ; rouvrir, non.
- Âge minimum (`type="number"`, `min={13}`, entier) et accord parental requis en dessous de (`min={18}`), aide « Jamais en
  dessous de 13 / 18 ans ». Champ vide ou sous le minimum : erreur près du champ, pas d'envoi, **aucune correction
  silencieuse**. Les bornes viennent de `fiche.bornes`, avec 13 et 18 comme planchers si elles manquent ou sont plus basses.
- Pseudos interdits : un par ligne, lignes vides ignorées ; l'API normalise, l'écran réaffiche ce qu'elle a gardé.
- Absents (§ 4) : données publiques des mineurs, signature parentale, vérification en direct.

- [ ] **Étape 1** : tests : 12, 17, vide et « 13,5 » refusés sans requête ; 13 et 18 acceptés ; bornes de l'API à 0 : les
  planchers restent ; 422 de l'API affiché sur le champ ; confirmation à la fermeture seulement ; aucun contrôle des trois
  réglages absents.
- [ ] **Étape 2** : implémenter ; commit `feat(web): règle les inscriptions et les âges sans descendre sous les minimums`.

### Tâche 5 : e-mails, mot de passe SMTP et essai

**Fichiers :** créer `parametres/courriel/page.tsx`,
`_composants/{Courriel.tsx,MotDePasseSmtp.tsx,Essai.tsx,MessagesFacultatifs.tsx}` ; modifier `actions.ts` ; tests à côté.

**Interfaces :** produit `essayerSmtp(valeurs: object, vers: string): Promise<ResultatEssai>` avec
`type ResultatEssai = 'reussi' | 'refuse' | 'injoignable' | 'trop-d-essais' | 'mot-de-passe' | 'panne' | { champs: Record<string, string> }`.

- Serveur, port, chiffrement (aucun, STARTTLS, TLS), identifiant, mot de passe, expéditeur, adresse de réponse. « Aucun »
  avec un mot de passe : avertissement « le mot de passe circulera en clair ».
- Mot de passe : champ vide, `autocomplete="new-password"`, jamais de valeur fournie ; « Un mot de passe est enregistré.
  Laissez vide pour le garder. » ; case « Effacer ». Aucun bouton pour relire l'ancien. Règle du point de revue 2.
- « Mot de passe actuel » de l'administrateur, demandé pour enregistrer et pour l'essai.
- **Envoyer un essai** : bouton hors soumission du formulaire, adresse choisie (préremplie avec `Moi.courriel`), valeurs
  **non enregistrées** ; inactif pendant l'envoi (« Envoi en cours… ») ; résultat dans une zone `role="status"` :
  - réussi : « Message d'essai envoyé à <adresse>. Vérifiez sa réception, puis enregistrez. »
  - refusé : « Le serveur d'e-mail a refusé l'envoi. Vérifiez l'identifiant, le mot de passe et l'expéditeur. »
  - injoignable : « Serveur d'e-mail injoignable. Vérifiez son adresse, le port et le chiffrement. »
  - trop d'essais, panne du panel : deux phrases distinctes, qui ne mettent pas le serveur SMTP en cause.
  Un champ modifié efface le résultat précédent. Un essai n'enregistre rien ; un échec n'empêche pas d'enregistrer.
- Messages : un interrupteur par message facultatif ; sécurité et accord parental cochés, désactivés, « toujours envoyé ».

- [ ] **Étape 1** : tests : la fausse API sert, à tort, un `mot_de_passe` : absent du HTML et des props client ; champ vide
  après écriture ; non renvoyé s'il est vide ; hôte changé sans ressaisie → ni essai ni `PUT` ; les trois issues, 429,
  panne, 422 ; l'essai envoie les valeurs non enregistrées et aucun `PUT` ; message obligatoire non décochable.
- [ ] **Étape 2** : implémenter ; commit `feat(web): règle et essaie l'envoi des e-mails depuis le panel`.

### Tâche 6 : maintenance, accès pilote et cache

**Fichiers :** créer `parametres/maintenance/page.tsx`,
`_composants/{Maintenance.tsx,AccesPilote.tsx,ViderCache.tsx}` ; modifier `actions.ts` ; tests à côté.

- État en tête, en mots : « Le site public est en ligne » ou « Le site public est en maintenance ».
- Interrupteur, message en deux langues (français obligatoire). L'interrupteur ne fait rien avant « Enregistrer ».
  **Activation** : dialogue « Les visiteurs verront ce message à la place du site. Le panel, la connexion et les QR
  continuent. », aperçu du message, saisie du mot `MAINTENANCE`, bouton « Mettre le site en maintenance », focus sur
  Annuler. **Désactivation** : dialogue simple « Le site devient visible de tous » (une base neuve démarre fermée).
  Message modifié seul : pas de dialogue.
- Accès pilote : créer un lien, montré une fois avec « Copier » (sélectionnable sans presse-papiers) ; « Révoquer »
  confirmé. Jamais gardé sur l'appareil. Créer quand un lien existe prévient qu'il remplace l'ancien.
- « Vider le cache » : confirmé, résultat annoncé ; sans « zone sensible ». Aucune carte Sauvegardes (spec 8).

- [ ] **Étape 1** : tests : activer sans le mot exact → bouton inactif, aucun `PUT` ; Entrée dans le champ avant le mot
  complet, Échap, Annuler : aucun `PUT` ; français vide refusé ; désactivation confirmée ; message seul → `PUT` direct ;
  lien montré puis absent au rechargement ; révocation ; cache : succès et échec.
- [ ] **Étape 2** : implémenter ; commit `feat(web): pilote la maintenance sans l'activer par erreur`.

### Tâche 7 : parcours de bout en bout et contrôle visuel

**Fichiers :** créer `apps/web/e2e/tests/admin/parametres.spec.ts`.

Les réglages sont **communs à toute la pile** et Playwright tourne à deux ouvriers et cinq largeurs : les écritures réelles
portent sur des champs sans effet ailleurs (slogan), dans **un seul projet** (1440), et remettent la valeur d'origine en
`finally` ; les autres largeurs ne font que lire et ouvrir puis annuler.

- [ ] Tests : entrée en super administrateur ; chaque onglet à `verifierAccessibilite`, sans débordement horizontal ;
  Enregistrer inactif, puis actif, Annuler restaure ; slogan enregistré et relu ; rédacteur : refus ; sans session : 404 ;
  dialogue de maintenance ouvert au clavier puis **annulé**, site toujours en 200 ; âge 12 refusé ; essai vers une adresse
  `.example` propre au test, message retrouvé dans Mailpit (`tag:lot-<lot>`), sans rien supprimer ; mot de passe d'essai
  saisi absent du contenu de la page après rechargement ; dialogue du barème ouvert puis annulé.
- [ ] Contrôle visuel à 375, 768, 1024, 1440 et 1920 px, chaque onglet et chaque dialogue ; 1440 comparé à
  `Admin Parametres.jpg`, écarts du § 4 attendus. Corrections dans les fichiers du lot.
- [ ] Commit `test(e2e): parcourt les paramètres du panel`.

### Tâche 8 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src/app/(admin)/admin/parametres apps/web/src/api/admin"`.
- [ ] `make coverage-diff BASE=feature/administration` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` : sans objet (aucun fichier d'API).
- [ ] `make e2e-fixtures`, puis `make e2e ARGS="tests/admin/parametres.spec.ts"`, avec le jeton e2e du superviseur.
- [ ] `make poids` vert, plafonds inchangés.
- [ ] Périmètre : `make devteam-perimetre LOT=15-ecrans-parametres PLAN=docs/superpowers/plans/administration/15-ecrans-parametres.md BASE=origin/feature/administration` ;
  attendu : « Périmètre OK ».
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
