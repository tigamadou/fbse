# Spec 2c : Pages légales et 404

Statut : validée par le porteur le 24 décembre 2026.

Complète la [conception d'ensemble](2026-12-23-plateforme-fbse-v1-design.md), qui fait foi pour l'architecture, et
s'appuie sur les [Fondations](2026-12-23-1-fondations.md), la [2a](2026-12-23-2a-accueil-actualites.md) et la
[2b](2026-12-24-2b-federation.md). Fiche du kit : [L6](../../kit/lots/L6-utilitaires.md). Textes :
[textes légaux provisoires](2026-12-24-2c-textes-legaux.md). Les choix marqués **[décidé]** viennent du porteur ; les autres
sont des propositions à corriger à la relecture.

## 1. But

Dire honnêtement qui édite le site, ce qu'il fait des données et comment il protège les mineurs. Remettre sur le bon
chemin un visiteur arrivé à une mauvaise adresse.

**Réussi si** : un parent trouve en moins d'une minute, sur un téléphone, ce que le site publie sur son enfant ; la personne
qui remplit le formulaire de contact peut lire la politique qu'elle accepte ; une adresse fausse mène à une page utile.

**Échec même si tout fonctionne** : un texte qui promet ce que le site ne fait pas ; un texte provisoire pris pour un texte
validé ; une information légale inventée ; une version publiée modifiée en silence.

## 2. Périmètre

**Dedans** : quatre pages légales, leurs textes provisoires, versions en base, API de lecture, impression, page 404
complète, correction de la 404 des adresses à extension.

**Dehors**

| Sujet | Où |
|---|---|
| Écran de rédaction et de publication des versions | 6a |
| Recherche de la page 404 | 7a |
| Articles sur les comptes, l'accord parental et l'acceptation des conditions | 5a |
| Articles sur les inscriptions, les résultats, les lieux et les communautés | spec qui livre chaque fonction |
| Relecture par un juriste, informations manquantes | avant la spec 8 |
| Consultation publique des anciennes versions, fichier PDF produit par le serveur | hors v1 |

## 3. Approches étudiées

| Approche | Compromis | Choix |
|---|---|---|
| **A. Textes en base avec versions, PDF par impression** | Modifiables en 6a, historique prêt pour les comptes ; l'enregistrement en PDF est moins pratique sur téléphone | **Retenue [décidé]** |
| B. Comme A, avec un vrai fichier PDF | Un outil de plus et une seconde mise en page à entretenir | Écartée ; ajout possible plus tard sans rien refaire |
| C. Textes dans le code | Le moins cher ; un développeur pour chaque correction, à reprendre en 5a | Écartée |

Autres décisions du porteur : la fédération n'a aucun texte validé, des textes provisoires sont rédigés **[décidé]**.

## 4. Quand les sources se contredisent

L'ordre de priorité du § 3 des Fondations s'applique, après ce tableau.

| Sujet | Contradiction | Règle retenue |
|---|---|---|
| Titres | Geist sur ces écrans | Rajdhani en capitales, comme décidé aux Fondations |
| Textes des maquettes | Comptes, base de données et inscriptions absents du site ; contact absent de la confidentialité | Remplacés par les textes provisoires |
| « Loi de 1901 » | Abrogée au Bénin par la loi n° 2025-19 sur les associations et fondations | Non reprise ; statut juridique « à compléter » |
| `dpo@fbse.bj` | Adresse non confirmée | Non affichée ; lien vers le formulaire de contact |
| « Imprimer » et « Télécharger en PDF » | Deux boutons, un seul geste possible | Un bouton « Imprimer ou enregistrer en PDF », à toutes les largeurs |
| Version sur mobile | Date seule | Date et version partout |
| Sélecteur de document | Absent sur mobile | Présent à toutes les largeurs, défilant comme les filtres existants |
| Page 404 | Recherche, et raccourcis vers trois pages non livrées | Pas de recherche avant la 7a ; raccourcis vers des pages ouvertes (§ 7) |

## 5. Documents et versions

App Django `legal`. Quatre documents, liste fixe : `mentions-legales`, `cgu`, `confidentialite`,
`protection-des-mineurs`. Leurs titres sont dans les dictionnaires du site.

| Champ d'une version | Règle |
|---|---|
| Document | Un des quatre |
| Numéro | Deux entiers, `1.0` ; unique par document ; toujours supérieur au dernier publié |
| Date de mise à jour | Obligatoire, jamais future |
| Introduction | Français obligatoire, anglais facultatif ; texte simple |
| Articles | Au moins un par langue remplie : clé, titre, corps |
| Provisoire | Vrai tant qu'un juriste n'a pas validé le texte |
| État | Brouillon ou publiée |

- **Une version publiée ne change plus et ne se supprime pas.** Toute correction, même d'une faute, est une nouvelle version.
  Un brouillon se modifie librement.
- **Le site montre la dernière version publiée.** Les précédentes restent en base ; la 5a s'en servira pour savoir ce que
  chaque personne a accepté.
- **Clé d'article** : en ASCII, unique dans la version, identique dans les deux langues. Elle sert d'ancre (`#vos-droits`) :
  un lien vers un article survit à une renumérotation. Le numéro affiché vient de l'ordre. La clé « contenu » est
  réservée et refusée : `id="contenu"` est la cible du lien d'évitement du site.
- **Corps** : le format par blocs des actualités, limité aux paragraphes et aux listes. Même validation, même rendu
  (`c-article-body`) ; l'éditeur de la 6a servira aux deux.
- **Anglais complet ou absent** : mêmes clés d'articles dans le même ordre, sinon refus.
- Écritures par des services Django seulement, que les données de démonstration emploient et que 6a appellera.

## 6. Pages légales

Écrans 36a et 36b, un seul gabarit (`c-legal-layout`). Adresses déjà fixées aux Fondations : `/mentions-legales`, `/cgu`,
`/confidentialite`, `/protection-des-mineurs`, et les mêmes sous `/en`.

- **Ordre** : fil d'Ariane (Légal, sans lien, puis le titre), sélecteur, titre, date et version, bouton d'impression, bandeau
  provisoire, sommaire, introduction, articles, encadré de contact.
- **Sélecteur** : des liens vers les quatre pages, la page courante marquée.
- **Bandeau provisoire** : « Document provisoire. Ce texte n'a pas encore été validé par un juriste. » Affiché si la version est
  provisoire, imprimé aussi. Ni rouge ni jaune seul : le texte porte l'information.
- **Sommaire** : collant à gauche sur grand écran, repliable (`details`) en dessous. L'article en cours de lecture y est
  marqué ; sans JavaScript, le sommaire fonctionne sans cette marque.
- **Encadré** : « Une question sur ce document ? Utilisez le formulaire de contact. »
- **Impression** : le bouton ouvre la fenêtre d'impression du navigateur ; il est absent sans JavaScript. La feuille imprimée
  porte le sigle, le titre, la version, la date, le bandeau et l'adresse de la page ; ni en-tête, ni pied de page, ni
  sélecteur, ni sommaire, ni boutons. Un titre d'article n'est jamais seul en bas de page.
- **Anglais** : mention « English translation for information only. The French version prevails. » Version non traduite : texte
  français et `c-lang-notice` à la place de cette mention.
- **Ouverture** : les quatre pages deviennent disponibles dans le registre. La colonne « Légal » du pied de page et le
  lien du formulaire de contact s'activent alors sans autre changement.
- **Absence et panne** : aucune version publiée, 404 ; API injoignable, 503 et `c-error-state`, par le mécanisme des fiches.

## 7. Page 404

Écrans 35a et 35b, composant `c-404` : sigle en gris clair (décoratif), « Erreur 404 », titre « Cette page n'existe pas ou a été
déplacée », une phrase, quatre raccourcis.

- **Phrase** : « Vérifiez l'adresse, ou repartez de l'une de ces pages. »
- **Raccourcis** : les quatre premières pages ouvertes de cette liste : Compétitions, Joueurs, Communautés, La Fédération,
  Actualités, Équipes nationales, Contact. Aujourd'hui : La Fédération, Actualités, Équipes nationales, Contact.
  Ceux de la maquette prendront leur place d'eux-mêmes à l'ouverture des pages.
- **Accueil** : le bouton actuel « Retour à l'accueil » disparaît ; le logo de l'en-tête y mène.
- **Un seul rendu** pour les deux 404 du site (dans une page existante, et adresse sans page), en français et en anglais,
  lisible sans JavaScript.
- Le titre du document reste « Page introuvable — FBSE ». Les pages 410 et 503 et la page d'erreur ne changent pas.
- **Adresses à extension** : `/inconnu.png` répond aujourd'hui une 404 vide, puis une 404 anglaise sans habillage. Elle doit
  donner la 404 du site, en français. Les vrais fichiers servis à la racine ne sont pas touchés.
- `globalNotFound` reste une option expérimentale de Next, à revérifier à chaque montée de version.

## 8. API

| Route | Rôle |
|---|---|
| `GET /api/v1/legal/{document}?langue=` | Dernière version publiée : numéro, date, provisoire, langue servie, introduction, articles |
| `GET /api/v1/etats/legal/{document}` | 204 ou 404, lue par le proxy du site |

Conventions de la spec 2a. Aucune route d'écriture.

## 9. Textes

Le fichier des [textes provisoires](2026-12-24-2c-textes-legaux.md) donne le français mot pour mot. Les agents ne le reformulent
pas ; ils écrivent la traduction anglaise, relue par le porteur avant la spec 8.

- **Seulement ce que le site fait aujourd'hui.** Chaque spec qui collecte une donnée ou ouvre un service publie une nouvelle
  version des documents concernés : cette règle rejoint les points à trancher du README des specs.
- **Une exception** : les textes disent qu'un signalement est réservé à la commission de discipline. Avant la 6b, personne ne peut
  le lire. La 6b, obligatoire avant la mise en ligne, devra garantir cette restriction.
- **Engagements de la fédération, que le site ne peut pas garantir** : traiter comme mineur un joueur dont l'âge est inconnu, retirer
  un contenu à la demande, ne vendre aucune donnée. Le porteur les confirme (§ 11).
- **Manques** : écrits « [à compléter : …] » dans le texte, jamais devinés.
- **Emplacement** : les textes sont recopiés dans l'app `legal` ; `docs/` n'est pas accessible au conteneur de l'API.
- **Chargement** : versions `0.1`, provisoires, par `make demo`. Relancer ne change rien ; un texte modifié sous un numéro
  déjà publié est refusé avec un message clair. La première version validée sera la `1.0`, chargée par la spec 8.

## 10. Critères d'acceptation

**Pages légales**
- [ ] Conformes aux captures à 375 et 1440 px, § 4 compris ; aucun débordement à 768, 1024 et 1920 px, en français et en
      anglais.
- [ ] Chaque page s'atteint depuis le pied de page et le sélecteur ; la politique s'ouvre depuis le formulaire de contact.
- [ ] Le français affiché est celui du fichier des textes, mot pour mot.
- [ ] Sommaire utilisable au clavier et sans JavaScript ; un lien vers `#vos-droits` arrive sur l'article, titre visible.
- [ ] Bandeau présent si la version est provisoire, à l'écran et à l'impression ; absent sinon.
- [ ] Impression : contenu du § 6 vérifié en média `print`, aucun élément d'habillage.
- [ ] Une version publiée ne peut être ni modifiée ni supprimée par les services ; une version plus récente la remplace.
- [ ] Aucune version publiée : 404. API arrêtée : 503.

**Page 404**
- [ ] Conforme aux captures, § 7 compris, pour une adresse sans page, une fiche inconnue et un lien court inconnu.
- [ ] Quatre raccourcis, tous ouverts ; ouvrir « Joueurs » dans le registre le fait apparaître à sa place (test unitaire).
- [ ] `/inconnu.png` : statut 404, page du site en français, avec et sans JavaScript ; les fichiers existants répondent toujours.

**Ensemble**
- [ ] `make poids` vert pour les quatre pages légales (type standard), plafonds inchangés.
- [ ] Aucune erreur d'accessibilité automatique (WCAG 2.1 A et AA) aux cinq largeurs ; `c-legal-layout` et `c-404` ont leur
      fiche et leur démonstration.
- [ ] `ci-ok` vert ; 100 % du code modifié couvert.

## 11. À fournir ou confirmer par le porteur avant la mise en ligne

Relecture des quatre textes par un juriste ; hébergeur ; numéro d'enregistrement et statut juridique de la fédération ;
directeur de la publication ; formalités auprès de l'APDP ; adresse dédiée aux données personnelles, s'il y en a une ;
durée de garde des e-mails reçus dans la boîte de la fédération ; journaux techniques de l'hébergeur ; les trois engagements du § 9. La spec 8 vérifie qu'aucune
version provisoire et aucun « à compléter » ne subsistent.

## 12. Laissé au constructeur

Découpage des composants et des routes, façon de détecter l'article en cours, mécanisme de la 404 à extension, façon de garantir
l'immuabilité, découpage en lots.

## 13. Organisation du travail

Mission devteam `pages-legales`, branche `feature/pages-legales`, partie de `develop`. Plans :
[docs/superpowers/plans/pages-legales/](../plans/pages-legales/README.md). Quatre lots.

```
1-legal-api ───────┐
2-page-404 ────────┼─ 4-ouverture-legale
3-gabarit-legal ───┘
```

### Lots

Chemins relatifs à `apps/web/` sauf mention. Tout lot possède aussi, pour chacun de ses composants `c-x` : son dossier
`src/composants/<X>/`, sa démonstration `src/app/[langue]/(demo)/demo/composants/c-x/`, son test
`e2e/tests/demo/c-x.spec.ts` et sa fiche `docs/composants/c-x.md` (racine du dépôt).

| Lot | Attend | Profil | Contenu | Fichiers exclusifs, en plus de la règle commune |
|---|---|---|---|---|
| `1-legal-api` | | api | App `legal` : versions, services, lecture, état, textes provisoires en français et en anglais | `apps/api/apps/legal/**`, `apps/api/openapi.yaml`, `src/api/schema.d.ts` |
| `2-page-404` | | complet | `c-404` (`Introuvable`), les deux 404 du site, adresses à extension | `src/app/global-not-found*`, `src/app/[langue]/(site)/{not-found.tsx,error.tsx,erreurs.scss,erreurs.test.tsx}`, `src/proxy*.ts`, `src/i18n/dictionnaires/erreurs.*`, `e2e/tests/{erreurs,langues,fiches,article,selection,liens}.spec.ts`, et depuis la racine du dépôt `scripts/poids-production.py`, `scripts/tests/poids-faux-site.py`, `scripts/tests/poids.bats` |
| `3-gabarit-legal` | | complet | `c-legal-layout` (`LegalLayout`), sommaire, impression, types | `src/api/legal*.ts`, `src/i18n/dictionnaires/legal.*`, `src/composants/{SiteHeader,SiteFooter}/*.scss`, `src/styles/**` |
| `4-ouverture-legale` | 1, 2, 3 | complet | Les quatre pages, lecture de l'API, registre des fiches, ouverture, poids | `src/app/[langue]/(site)/(legal)/**`, `src/api/legal*.ts`, `src/fiches/**`, `src/config/navigation*.ts`, `src/composants/{SiteHeader,SiteFooter}/**`, `src/composants/LegalLayout/**`, `src/composants/ContactForm/**`, `src/i18n/dictionnaires/legal.*`, `e2e/outils/adresses.json`, `e2e/tests/{legal,navigation,habillage,contact}.spec.ts`, `poids/{mentions-legales,cgu,confidentialite,protection-des-mineurs}.json`, `docs/superpowers/specs/README.md` |

### Contrats entre lots

Noms et signatures fixés : un lot ne les change pas sans arbitrage.

```ts
// 1 : GET /api/v1/legal/{document}?langue=fr|en ; 404 si document inconnu ou aucune version publiée
// 1 : GET /api/v1/etats/legal/{document} ; 204 ou 404, sans corps ; lit la base
// 3 : src/api/legal.ts, types seuls ; le lot 4 y ajoute la lecture
export type CleLegale = 'mentions-legales' | 'cgu' | 'confidentialite' | 'protection-des-mineurs';
export type VersionLegale = {
  document: CleLegale;
  numero: string;                 // « 0.1 »
  mis_a_jour_le: string;          // AAAA-MM-JJ
  provisoire: boolean;
  langue: Langue;                 // langue servie
  introduction: string;
  articles: { cle: string; titre: string; corps: Bloc[] }[];   // paragraphes et listes ; Bloc de src/api/contenus.ts
};
// 4 : src/api/legal.ts
export type LectureLegale = { etat: 'ok'; version: VersionLegale } | { etat: 'introuvable' | 'indisponible' };
export async function lireLegal(document: CleLegale, langue: Langue): Promise<LectureLegale>;

// 3 : src/composants/LegalLayout/LegalLayout.tsx, composant serveur ; rend tout le contenu de <main> (posé par la page), fil d'Ariane compris
export function LegalLayout(p: {
  langue: Langue;                 // langue de la page
  version: VersionLegale;
  documents: { cle: CleLegale; href: string }[];   // sélecteur, dans l'ordre ; adresses déjà localisées
  adresse: string;                // adresse publique complète, imprimée
  contact?: string;               // adresse localisée du formulaire ; absente, l'encadré est masqué
}): ReactNode;
// 3 : dictionnaires legal.fr et legal.en ; « titres » : Record<CleLegale, string>, titres longs

// 2 : src/composants/Introuvable/Introuvable.tsx, sans hook, employé par les deux 404
export function Introuvable(p: { langue: Langue }): ReactNode;
// 2 : src/composants/Introuvable/raccourcis.ts ; lit le registre à l'appel
export function raccourcis(langue: Langue): { cle: ClePage; href: string }[];   // quatre au plus
```

### Table de contrôle

| Producteur | Consommateur | Fichier ou interface | Verdict |
|---|---|---|---|
| 1 | 4 | Forme JSON, route d'état | Fixée ; fusionné avant |
| 3 | 4 | `LegalLayout`, types, dictionnaires, SCSS de l'en-tête et du pied de page | Successifs ; le 4 ne retouche le gabarit que pour un défaut vu sur les vraies pages |
| 1 | 3 | `VersionLegale` | Écrite à la main au 3, d'après ce contrat ; le 4 prouve qu'elle correspond au schéma |
| 2 | 4 | `proxy.ts`, `fiches/registre.ts` | Fichiers distincts : le 2 ne touche pas au registre, le 4 pas au proxy |
| 2 | 3 | `src/styles/**` | Au 3 seul ; un token manquant au 2 se signale |
| 2 | 4 | Raccourcis de la 404 | Aucune page légale dans la liste : l'ouverture ne change rien |
| 1 | 2, 3 | Fichiers générés | Le 1 seul les régénère |

### Arbitrages

- **Impression** : l'en-tête et le pied de page du site sont masqués à l'impression sur toutes les pages, pas seulement les légales.
- **Fil d'Ariane et encadré de contact** : masqués à l'impression, comme le reste de la navigation.
- **Lien de la politique dans le formulaire de contact** : nouvel onglet, pour que le visiteur ne perde pas sa saisie, et zone
  tactile de 44 px. `ContactForm` revient au lot 4 pour ce seul lien.
- **Lot 4 après le lot 2** : aucun fichier commun, mais le lot 4 contrôle le site complet et retire du README des specs le point
  corrigé par le lot 2.
- **Anglais complet ou absent** : introduction et articles anglais vont ensemble ; l'un sans l'autre est refusé.
- **Immuabilité** : un déclencheur PostgreSQL la garantit en base, en plus des services.
- **Schéma** : les blocs légaux ont leur composant `BlocLegal` (paragraphe et liste) ; `Bloc` des actualités ne change pas.
- **Copie des textes** : l'app `legal` garde une copie à l'octet près du fichier des textes, contrôlée par son empreinte. Ce fichier
  ne change donc pas pendant la mission.
- **Gris des numéros d'article et de « Erreur 404 »** : `$color-ink-3`, plus foncé que la maquette, pour un contraste d'au moins 4,5:1.
- **Titre anglais** : « Protection of minors », libellé déjà employé par le pied de page.
- **Fichiers à la racine** : `/icon.svg` est le seul ; un test échoue si un autre apparaît sans être déclaré au proxy.
- **h1 de la 404** : les scripts de poids changent avec la page, dans le lot 2.
