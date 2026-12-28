# Lot 4 — Partage et ouverture des affiches — Plan d'implémentation

> **Pour les agents d'exécution** : tâche par tâche, tests d'abord, cases `- [ ]`.

**Objectif** : « Télécharger l'affiche » dans le panneau Partager et sur la page plein écran du QR, seulement quand
l'affiche existe ; preuves du § 7 ; feuille d'essai d'impression pour le porteur.

**Architecture** : la disponibilité et les formats viennent de `GET /api/v1/affiches/{prefixe}/{code}` (lot 1), jamais
d'une règle recopiée côté site. Le panneau la demande **depuis le navigateur, à l'ouverture du dialogue** : rien au
chargement d'une page, aucun appel serveur de plus sur les fiches. La page du QR, sans JavaScript, la lit côté serveur.
Les liens sont de simples `<a href="/affiche/…">` servis par le lot 3.

Écarté : lire l'affiche dans `SharePanel` côté serveur. Les tests des pages team, lieu et communauté vérifient la liste
exacte des appels à l'API (hors périmètre), et un composant asynchrone imbriqué ne se rend pas sous Vitest.

**Stack** : Next.js, React, SCSS, Vitest, Playwright. Aucune dépendance nouvelle.

**Spec** : `docs/superpowers/specs/2026-12-28-7b-affiches.md` (§ 6, 7, 9 « Organisation du travail » ; elle fait
autorité). Plan de la mission `affiches`, lot `4-partage-ouverture` sur 4.

## Exécution

- **Mission** : `affiches` · **Issue** : à compléter au lancement
- **Branche** : `feature/affiches-4-partage-ouverture` · **Base** : `feature/affiches` · **Profil** : complet
- **Dépendances** (à fusionner avant) : `3-route-affiche`.
- `make` dans le worktree du lot. Un commit par tâche, une ligne, Conventional Commits en français, sans numéro d'issue
  ni trailer, **jamais de co-auteur IA** ; ni `--force`, ni `--no-verify`.

## Avancement

Statut : ⬜ à faire · Prochaine tâche : 1

- [ ] **Tâche 1** Adresses, textes et liens d'affiche · `feature/affiches-4-partage-ouverture`
- [ ] **Tâche 2** Panneau Partager, choix de plateforme compris
- [ ] **Tâche 3** Page plein écran du QR, sans JavaScript
- [ ] **Tâche 4** Démonstration et fiche du composant
- [ ] **Tâche 5** Parcours de bout en bout, preuves du § 7, poids
- [ ] **Tâche 6** Feuille d'essai d'impression et index des specs
- [ ] **Tâche 7** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher **seulement après tests verts** ; interruption : noter l'étape,
les fichiers touchés et la suite dans `> Reprise :`.

## Arbitrages reçus

Rendus à la relecture croisée ; ils priment sur le reste de ce plan.

- Une `plateforme` vide n'est jamais envoyée ; sur autre chose qu'une communauté, ou pour un lien non contrôlé, 404. Langue inconnue : 400 de l'API.
- Le lien est dans le panneau Partager, pas dans la colonne de la fiche. Le panneau lit l'API à son ouverture, depuis le navigateur.
- Plafonds de poids inchangés ; écart mesuré, 1 Ko au plus par page.
- Sans JavaScript, l'affiche d'un groupe précis n'a pas de lien : limite acceptée, l'affiche de la communauté reste accessible.

## Fichiers du lot (exclusifs)

- `apps/web/src/composants/SharePanel/**`
- `apps/web/src/composants/ShareCard/**`
- `apps/web/src/composants/Qr/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-panel/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-share-card/**`
- `apps/web/src/app/[langue]/(demo)/demo/composants/c-qr/**`
- `docs/composants/c-share-panel.md`
- `docs/composants/c-share-card.md`
- `docs/composants/c-qr.md`
- `apps/web/src/i18n/dictionnaires/partage.*`
- `apps/web/src/app/[langue]/(nu)/**`
- `apps/web/e2e/tests/**`
- `docs/affiches-essai-impression.md` [nouveau] (contenu demandé par la spec, fichier non nommé par elle)
- `docs/superpowers/specs/README.md`
- `docs/superpowers/plans/affiches/4-partage-ouverture.md` (ce plan : Avancement)

`ShareCard` et `Qr` ne devraient pas changer : la carte mène déjà au plein écran, qui portera les liens.

## Fichiers en lecture seule

Tout le reste, dont `apps/api/**`, `apps/web/src/{affiche,api,config,styles}/**`, `apps/web/src/app/affiche/**`,
`apps/web/src/app/[langue]/(site)/**`, `apps/web/poids/**`, `apps/web/package*.json`, `apps/web/e2e/package*.json`,
`apps/web/e2e/outils/**`, `docs/affiches.md`, `scripts/**`, `make/**`, `docker/**`, `compose*.yml`, `design/**`.
Besoin d'y toucher → **s'arrêter et le signaler dans l'issue**.

## À vérifier au lancement

- `GET /api/v1/affiches/{prefixe}/{code}?langue=&plateforme=` : publique, 200 → `Affiche` avec
  `formats: ('a4' | 'a5')[]` ; sinon 404.
- Préfixes servis : `i`, `t` (tournoi), `k` (communauté), `l` (lieu), `e` (team).
- Nom du type dans `components['schemas']` (`api/schema.d.ts`), supposé `Affiche`.
- `src/api/affiche*.ts` (lot 3) : lecture serveur, supposée `lireAffiche(prefixe, code, { langue, plateforme })` →
  `{ etat: 'ok'; affiche } | { etat: 'introuvable' | 'indisponible' }`, trois secondes au plus.
- Adresse du fichier : `/affiche/<préfixe>/<code>-<format>.pdf`, `?plateforme=<clé>`, `?langue=en` ; sans `langue`, le
  français. Jamais de préfixe `/en` dans le chemin.
- Clé de plateforme = clé de service de la 3c (`wa`, `dc`…), la même que dans `/k/<code>/<clé>`.
- Nom du fichier : `fbse-tournoi-<code>-<format>.pdf` (spec) ; forme exacte pour les autres modèles et avec plateforme.
- `SharePanel`, `PanneauPartage`, `plein-ecran.tsx` : inchangés par les missions 4a à 7a (signatures actuelles).
- Liens des communautés transmis au panneau par leur page : seuls les liens **contrôlés** (règle 6c, « lien désigné par
  son service »).
- `FicheTournoi.lien` (4a), préfixe `i` quand les inscriptions sont ouvertes (5b) ; statuts `inscriptions-ouvertes`,
  `termine`, `annule` ; tournois de démonstration dans chacun.
- Tests existants des lots 2 et 3 couvrant le § 7 (tableau de la tâche 5), dont `e2e/tests/affiche.spec.ts`.

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base, de l'ORM ni de `fetch` côté serveur (fausse API
  `node:http`) ; dans un test jsdom de composant client, `fetch` est remplacé par une fonction de test
  (`vi.stubGlobal`). Jamais de production pliée à un test. 100 % du code modifié. Ni `retry` ni attente fixe.
- Composants serveur par défaut ; aucun texte en dur côté client ; FR et EN, mêmes clés, 30 % de marge.
- Tokens seuls, BEM, aucune règle SCSS nouvelle attendue : réutiliser `c-share-panel__telecharger` et `__format`.
- WCAG 2.1 AA : cibles de 44 px, groupe nommé, focus visible.
- Plafonds de `scripts/poids-plafonds.json` inchangés. Dépôt public, données en `.example`, aucun secret.

## Points de revue

1. **Bouton vers un 404** : annulé, terminé, brouillon, lien retiré, préfixe sans modèle, panne de l'API, réponse d'une
   autre plateforme arrivée en retard.
2. **Fraîcheur** : la disponibilité est redemandée à chaque ouverture ; aucune mémorisation côté client.
3. **Plateforme** : le lien suit le choix ; jamais l'affiche de la fiche sous le choix « WhatsApp ».
4. **Aucune requête sans ouverture** ni pour un autre préfixe (`a`, `j`, `g`, `s`, `c`, `d`).
5. **Langue** : celle de la page, même si le contenu est servi dans l'autre.
6. **Sans JavaScript** : liens présents dans le HTML de `/qr/…`, QR toujours entier à l'écran.
7. **Poids** : rien de la bibliothèque PDF dans le navigateur ; `@/affiche` n'est importé par aucun fichier du lot.
8. Aucun test existant affaibli (dont « aucune mention d'affiche », à restreindre au rendu fermé, pas à supprimer).

Toute UI : test de bout en bout **et** contrôle visuel à 375, 768, 1024, 1440 et 1920 px, FR et EN.

---

### Tâche 1 : adresses, textes et liens d'affiche

**Fichiers :**
- Créer : `composants/SharePanel/{affiche.ts,LiensAffiche.tsx}`
- Modifier : `dictionnaires/partage.{fr,en}.ts`
- Test : `composants/SharePanel/{affiche.test.ts,LiensAffiche.test.tsx}`

**Interfaces :**
- Produit (module sans `config/site`, importable par le navigateur) :

```ts
type Cible = { prefixe: string; code: string; plateforme?: string };
type Format = 'a4' | 'a5';
aUneAffiche(prefixe: string): boolean                         // i, t, k, l, e
cheminAffiche(cible: Cible, format: Format, langue: Langue): string
cheminDonneesAffiche(cible: Cible, langue: Langue): string    // /api/v1/affiches/…
```

- `LiensAffiche({ formats, cible, langue })` : ni `'use client'` ni appel ; rien si `formats` est vide ; sinon un
  `role="group"` nommé « Télécharger l'affiche » / « Download the poster » et un lien `download` par format, texte « A4 »,
  « A5 ». Importe `share-panel.scss`.
- Texte : `partage.affiche`.

- [ ] **Étape 1** : tests : `chemin_fr_sans_parametre`, `chemin_en_porte_langue`, `plateforme_puis_langue`,
  `prefixes_sans_affiche_refuses` (`a`, `j`, `g`, `s`, `c`, `d`, majuscule), `deux_formats_deux_liens_dans_l_ordre`,
  `un_format_un_lien`, `aucun_format_aucun_groupe`, `groupe_nomme_fr_et_en`. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/web/src/composants/SharePanel` vert ; cocher ; commit
  `feat(web): liens de téléchargement d'une affiche`.

### Tâche 2 : panneau Partager

**Fichiers :**
- Créer : `composants/SharePanel/AfficheDuPanneau.tsx` (`'use client'`)
- Modifier : `composants/SharePanel/{SharePanel.tsx,PanneauPartage.tsx}`
- Test : `AfficheDuPanneau.test.tsx`, `PanneauPartage.test.tsx`, `SharePanel.test.tsx`

**Interfaces :**
- Consomme : tâche 1.
- `AfficheDuPanneau({ cible, langue, libelle })` : un `fetch` de `cheminDonneesAffiche` au montage, abandonné au
  démontage (`AbortController`) ; 200 → `LiensAffiche` ; 404, autre statut, réseau ou corps illisible → rien, sans
  message. Le libellé arrive en propriété (chaîne), pas par le dictionnaire.
- `SharePanel` : signature publique **inchangée** (aucune page à modifier) ; passe au panneau
  `affiche?: { cible; langue; libelle }` seulement si `aUneAffiche(lien.prefixe)`.
- `PanneauPartage` : monte `AfficheDuPanneau` **seulement quand `ouvert`**, dans `c-share-panel__bas`, sous le
  téléchargement du QR, avec `plateforme: service?.cle` et `key={service?.cle ?? ''}` : changer de destination repart de
  zéro.

- [ ] **Étape 1** : tests : `ferme_aucune_requete`, `ouverture_une_requete_puis_a4_a5`, `communaute_a5_seul`,
  `404_aucun_bouton`, `panne_reseau_aucun_bouton`, `prefixe_a_aucune_requete`, `choisir_whatsapp_suit_la_plateforme`
  (href avec `plateforme=wa`), `plateforme_en_404_aucun_bouton`, `reponse_tardive_de_la_fiche_ignoree`,
  `rouvrir_redemande`, `en_anglais_langue_en`. Restreindre `aucune mention d’affiche` au rendu serveur fermé.
- [ ] **Étape 2** : implémenter. `composant client n’importe pas le générateur` reste vrai ; ajouter la même garde
  contre `@/affiche` et `config/site`.
- [ ] **Étape 3** : `make test-cible T="apps/web/src"` vert (les pages team, lieu, communauté passent **sans retouche**)
  et `make typecheck` ; commit `feat(web): propose l'affiche dans le panneau Partager`.

### Tâche 3 : page plein écran du QR

**Fichiers :**
- Modifier : `(nu)/qr/plein-ecran.tsx`, `(nu)/qr/[prefixe]/[code]/page.tsx`, `…/[service]/page.tsx`,
  `…/qr-plein-ecran.scss` seulement si la mise en page l'exige
- Test : les deux `page.test.tsx`

**Interfaces :**
- Consomme : `lireAffiche` (lot 3), `LiensAffiche`.
- `PleinEcran` gagne `formats?: Format[]` ; liens placés sous le lien en clair. Page à trois segments :
  `plateforme: service`.
- Les pages lisent l'affiche en parallèle du lien, seulement si `aUneAffiche(prefixe)` ; `introuvable` ou
  `indisponible` : page inchangée (le QR prime). `generateMetadata` ne la lit pas.

- [ ] **Étape 1** : tests avec fausse API : `team_un_lien_a4`, `tournoi_a4_et_a5`, `service_porte_la_plateforme`,
  `affiche_404_page_sans_bouton`, `affiche_en_panne_qr_affiche`, `prefixe_sans_affiche_aucun_appel`,
  `en_anglais_langue_en`. Voir échouer.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : tests verts ; commit `feat(web): propose l'affiche sur la page plein écran du QR`.

### Tâche 4 : démonstration et fiche

**Fichiers :**
- Modifier : `c-share-panel/{page.tsx,page.test.tsx}`, `dictionnaires/partage.*` (`demo.cas.affiche`),
  `docs/composants/c-share-panel.md`, et `c-share-card.md` (une phrase : l'affiche est au plein écran)

- Cas ajouté **en dernier** (les tests existants repèrent les déclencheurs) : team de démonstration `e/ctn`, lien réel,
  donc bouton visible avec `make e2e-fixtures`.
- Fiche : remplacer « Le bouton d'affiche attend la spec 7b » par la règle : préfixes, demande à l'ouverture, plateforme,
  absence silencieuse, plein écran sans JavaScript.

- [ ] Test du cas à voir échouer, implémenter, `make test-cible T="apps/web/src"` ; commit
  `docs(web): démontre et décrit le téléchargement d'affiche`.

### Tâche 5 : parcours, preuves du § 7 et poids

**Fichiers :** créer `e2e/tests/affiche-partage.spec.ts` ; `e2e/tests/demo/c-share-panel.spec.ts` si besoin.

**Interfaces :** codes et statuts des tournois lus par l'API, jamais écrits en dur ; `k/tkc`, `l/akp`, `e/ctn`. Aucun
test n'écrit en base.

- [ ] Tests, à voir échouer avant la tâche 2 ou notés verts d'emblée :
  - `page_de_tournoi_ouvert_propose_a4_et_a5`, puis téléchargement : nom `fbse-tournoi-<code>-a4.pdf`, type
    `application/pdf`, début `%PDF` ;
  - `i_et_t_meme_fichier` (mêmes octets, même langue, même format) ;
  - `lieu_a5`, `team_a4`, `communaute_a5_et_chaque_groupe` (le href suit le choix ; chaque adresse répond 200) ;
  - `plateforme_inconnue_404`, `termine_et_annule_sans_bouton_et_404`, `article_sans_bouton` ;
  - `aucune_requete_d_affiche_avant_ouverture` (requêtes observées) ;
  - `sans_javascript_partager_puis_telecharger` (`javaScriptEnabled: false`, FR et EN) ;
  - `ancien_papier` : `/i/<code>` d'un tournoi aux inscriptions closes répond et mène à `/tournois/<slug>` ;
  - `cache_cinq_minutes` : `max-age` du PDF ≤ 300 ;
  - `verifierAccessibilite` du panneau et de `/qr/e/ctn` ; aucun débordement horizontal ; `.c-qr` entièrement dans la
    fenêtre aux cinq largeurs ; captures `resultats/captures/affiche-…`.
- [ ] `make up`, `make e2e-fixtures`, `make e2e ARGS="tests/affiche-partage.spec.ts"`, puis `partage.spec.ts`,
  `qr.spec.ts`, `affiche.spec.ts`.
- [ ] Contrôle visuel du panneau et du plein écran (37a à 37e restent la référence des PDF, pas du panneau).
- [ ] Preuves du § 7 : ouvrir chaque test cité, le lancer, noter son nom dans le rapport. **Preuve absente : le signaler**
  (lot fautif), ne pas la réécrire ailleurs.

| Critère § 7 | Preuve attendue |
|---|---|
| 1 Modèles et formats conformes, FR et EN, en image | lot 2, `make test-cible T=apps/web/src/affiche` : cinq couples × deux langues |
| 2 QR lu à 150 ppp, noir et blanc strict, chaque PDF | lot 3, `affiche.spec.ts` |
| 3 Nom de 120 caractères, sans lieu, en ligne, jeux, `ɖ` `ɔ` | lot 2 |
| 4 Ouvertes puis closes en 5 min ; ancien papier | lot 1 (appel et lien selon l'état), lot 3 (cache), ici `cache_cinq_minutes`, `ancien_papier` |
| 5 Liens contrôlés seuls ; retiré → 404 | lot 1 (lien retiré), ici choix et `plateforme_inconnue_404` |
| 6 Titre, langue, texte sélectionnable ; deux lecteurs | lots 2 et 3 ; complété par la feuille d'essai |
| 7 Poids inchangé, `ci-ok`, 100 % | ici et tâche 7 |
| 8 Impression réelle | feuille d'essai, au porteur, non bloquante |

- [ ] Poids : `make poids` sur la base puis sur la branche ; tableau avant / après des pages team, lieu, communauté,
  article et tournoi. Attendu : plafonds tenus, écart de 1 Ko au plus (code du bouton), sinon s'arrêter.
- [ ] Commit `test(web): parcours et preuves des affiches`.

### Tâche 6 : feuille d'essai et index des specs

**Fichiers :** créer `docs/affiches-essai-impression.md` ; modifier `docs/superpowers/specs/README.md`.

La feuille tient sur une page, en français simple, sans vocabulaire technique hors commandes :

1. **Obtenir les fichiers** : `make up`, `make demo`, ouvrir `http://localhost:3400`, puis Partager → Télécharger
   l'affiche. Cinq fichiers : tournoi A4, tournoi A5, communauté A5, lieu A5, team A4 (pages exactes à citer).
2. **Imprimer** : imprimante de bureau noir et blanc, format du fichier, échelle « taille réelle » (100 %).
3. **Scanner** avec un téléphone ordinaire : A4 à 3 m, A5 à 2 m ; puis sur une photocopie.
4. **À savoir** : en local, le QR mène à une adresse `localhost` que le téléphone ne peut pas ouvrir ; le test réussit si
   l'adresse lue est celle écrite sous le QR. L'adresse définitive sera un peu différente : refaire un essai à la mise en
   ligne.
5. **Tableau à cocher**, une ligne par fichier : s'ouvre sur le téléphone ; s'ouvre sur l'ordinateur ; rien de coupé ;
   accents, `ɖ`, `ɔ` lisibles ; lu à distance ; lu en photocopie ; date et lieu justes ; remarques.
6. Modèle d'imprimante, téléphone, date de l'essai.

Index des specs, dans « Points à trancher » : limite de débit de la spec 8 sur `/affiche/*.pdf` et
`/api/v1/affiches/…` avec `/qr/*.png` ; essai d'impression à refaire avec l'adresse publique. L'état de la 7b reste
« Validée ».

- [ ] Vérifier chaque étape de la feuille sur la pile locale du lot (port de `.agent.env`), sans imprimer ; commit
  `docs: feuille d'essai d'impression des affiches`.

### Tâche 7 : vérification du lot

**Fichiers :** aucun nouveau.

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/web/src"`.
- [ ] `make coverage-diff BASE=feature/affiches` : 100 % du code modifié.
- [ ] `make check-generated` (rien ne change), `make migrations-check` (sans objet).
- [ ] `make e2e` avec le jeton e2e du superviseur, puis `make poids`.
- [ ] Périmètre :
  `make devteam-perimetre LOT=4-partage-ouverture PLAN=docs/superpowers/plans/affiches/4-partage-ouverture.md BASE=origin/feature/affiches` ;
  « Périmètre OK ».
- [ ] Rapport final `Statut: DONE|PARTIAL|BLOCKED`, commits, commandes et résultats ; signaler : preuves du § 7 une par
  une, poids avant / après, essai d'impression à faire par le porteur, limites (maquette du lieu ; affiche d'un groupe
  sans JavaScript).
