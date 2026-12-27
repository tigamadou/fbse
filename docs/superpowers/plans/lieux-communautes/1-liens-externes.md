# Liens externes — Plan d'implémentation

> **Pour les agents d'exécution** : exécuter tâche par tâche, tests d'abord. Les étapes utilisent la syntaxe à cases
> `- [ ]`.

**Objectif** : le service de liens courts sait rediriger vers un groupe d'un des six services (`/<préfixe>/<code>/<service>`)
et le décrire à l'API, sans jamais envoyer ailleurs que vers les formes d'adresses du § 6 de la spec. Aucune communauté
ici : le préfixe de démonstration `d` sert d'essai, le préfixe `k` vient au lot 3.

**Architecture** : `apps/liens/externes.py` (liste des services et `normaliser()`, fonction pure, barrière de sécurité
de la mission) ; `contrat.py` gagne `joindre`, facultatif ; `services.resoudre_service()` compose `resoudre()`,
`joindre` et `normaliser` ; deux vues (redirection, lecture) sur des routes à trois parties. Aucune migration, aucune
écriture. Le proxy Caddy accepte déjà la troisième partie (`docker/Caddyfile`, motif `@lien`) : rien à y changer.

**Stack** : Django 6.1, DRF, drf-spectacular, PostgreSQL 18, pytest ; Playwright.

**Spec** : `docs/superpowers/specs/2026-12-27-3c-lieux-communautes-associations.md` (§ 6, 9, 11, 14 et § 17
« Organisation du travail » ; elle fait autorité). Plan de la mission `lieux-communautes`, lot `1-liens-externes` sur 14.

## Exécution

- **Mission** : `lieux-communautes` · **Issue** : à créer
- **Branche** : `feature/lieux-communautes-1-liens-externes` · **Base** : `feature/lieux-communautes` · **Profil** : complet
- **Dépendances** : aucune. Ce lot est le premier à régénérer `apps/api/openapi.yaml` et `apps/web/src/api/schema.d.ts`
  (puis le 5, puis le 6, jamais en même temps).
- Toutes les commandes `make` se lancent dans le worktree du lot.
- En exécution automatisée, un commit par tâche est autorisé sur la branche du lot ; message d'une ligne, Conventional
  Commits en français, sans numéro d'issue, sans trailer, **jamais de mention de co-auteur IA**. Sinon, aucun commit
  sans demande explicite. Jamais de commit sur `develop`, `main` ou `feature/lieux-communautes`, jamais de `--force`,
  jamais de `--no-verify`.

## Avancement

Statut : 🟡 en cours · Prochaine tâche : 3

- [x] **Tâche 1** Services et `normaliser()` · `feature/lieux-communautes-1-liens-externes`
- [x] **Tâche 2** Contrat `joindre`, démonstration et résolution
- [ ] **Tâche 3** Routes à trois parties : redirection et lecture
- [ ] **Tâche 4** Fichiers générés et tests de bout en bout
- [ ] **Tâche 5** Vérification du lot

> Reprise : (vide)

Statuts : ⬜ à faire · 🟡 en cours · ✅ terminé. Cocher une case **seulement après tests verts**. Interruption en cours
de tâche : cocher ce qui est fini et noter ici `> Reprise :` l'étape en cours, les fichiers touchés et la prochaine
étape.

## Fichiers du lot (exclusifs)

- `apps/api/apps/liens/**`
- `apps/api/openapi.yaml` (généré : `make generate`)
- `apps/web/src/api/schema.d.ts` (généré : `make generate`)
- `apps/web/e2e/tests/liens.spec.ts`
- `docs/superpowers/plans/lieux-communautes/1-liens-externes.md` (ce plan : Avancement)

## Fichiers en lecture seule

- `docker/Caddyfile`, `compose*.yml`, `make/**`, `scripts/**`
- `apps/api/config/**`, `apps/api/conftest.py`, `apps/api/pyproject.toml`, `apps/api/uv.lock`
- `apps/api/apps/**` hors `liens/`
- `apps/web/src/api/liens.ts`, `liens.test.ts`, `apps/web/src/proxy.ts`, `apps/web/src/app/qr/**` (lot 7)
- Tout le reste de `apps/web/**`, `docs/superpowers/specs/**`

Besoin d'y toucher → **s'arrêter et le signaler dans l'issue** (jamais de modification de ces fichiers depuis ce
lot).

## Contraintes globales

- Test écrit d'abord, vu en échec, puis code. Aucun mock de la base ni de l'ORM. Les fournisseurs factices de
  `liens/tests/conftest.py` sont des modules de contrat, pas des mocks de base. Ne jamais modifier le code de production
  pour faire passer un test (le signaler). 100 % du code modifié couvert. Ni `retry` ni attente fixe.
- `pytest` tourne avec `filterwarnings = error` ; `mypy` est strict ; `ruff` sélectionne les règles `S`.
- Aucune migration, aucune dépendance, aucune écriture par les nouvelles routes.
- **Aucun test ne suit une redirection externe** (ni `page.goto`, ni `follow=True`) : il lit `Location` (§ 17,
  Arbitrages). Adresses de groupes des essais visiblement fausses, aucun vrai numéro.
- Contrats du § 17 à la lettre : `Service`, `AdresseRefusee`, `normaliser(service, adresse) -> str`,
  `joindre(cible, service) -> str | None`.
- Tests e2e complets laissés à la CI ; en local, `tests/liens.spec.ts` seul.

## Points de revue

1. **`normaliser` est la barrière de sécurité de la mission** : ce qu'elle rend est reconstruit à partir de morceaux
   validés, jamais une tranche libre du texte reçu ; liste blanche, donc toute forme non prévue est refusée.
2. Aucune route n'envoie vers une adresse qui n'est pas passée par `normaliser` à la requête même.
3. L'adresse d'un groupe n'apparaît **que** dans `Location` : ni corps de réponse, ni journal.
4. **Ordre des routes** : `…/{code}/aller` n'est jamais pris pour le service « aller ».
5. Redirection : 302, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`.
6. Les liens à deux parties (`/d/otk3`, `/j/…`, `/e/…`) ne changent pas.
7. Pas d'interface dans ce lot : aucun contrôle visuel propre.

---

### Tâche 1 : services et `normaliser()`

**Fichiers :**
- Créer : `apps/api/apps/liens/externes.py`
- Test : `apps/api/apps/liens/tests/test_externes.py`

**Interfaces :**
- Consomme : rien (module sans accès à la base).
- Produit :

```python
class Service(models.TextChoices):
    WHATSAPP = "wa", "WhatsApp"
    DISCORD = "dc", "Discord"
    TELEGRAM = "tg", "Telegram"
    FACEBOOK = "fb", "Facebook"
    TIKTOK = "tt", "TikTok"
    INSTAGRAM = "ig", "Instagram"

class AdresseRefusee(ValueError): ...   # son message ne contient jamais l'adresse (elle peut porter un numéro)

def normaliser(service: str, adresse: str) -> str: ...
```

**Règles, dans cet ordre** (`fullmatch` partout, jamais `match` ni `$`) :

1. `service` est une valeur exacte de `Service` (minuscules), sinon `AdresseRefusee`.
2. **Tous** les caractères de `adresse` sont entre U+0021 et U+007E, sans `\`. Refuse d'un coup espaces (bords compris :
   rien n'est retiré), contrôles, non ASCII, paramètres compris. Ce test précède toute mise en minuscules (le signe
   Kelvin deviendrait « k »).
3. Découpage par une seule expression (pas `urlsplit`, qui retire en silence des caractères) :
   `https://` (casse ignorée), autorité `[^/?#]*`, chemin `(/[^?#]*)?`, puis `?…` et `#…` facultatifs, **jetés**.
4. L'autorité en minuscules, privée d'**un** préfixe `www.`, est **égale** à un domaine du service. Port (même `:443`
   ou `:` seul), identifiants (`@`), `%`, point final et sous-domaines tombent ainsi.
5. Chemin : une seule barre finale tolérée et retirée ; le reste correspond en entier à une forme du tableau. Mots
   fixes (`channel`, `invite`, `joinchat`, `groups`) sensibles à la casse ; `%` n'est admis nulle part.
6. Tout `code` ou `nom` contient au moins une lettre ou un chiffre (donc ni `.` ni `..`) et n'est pas un nom réservé du
   service (comparaison en minuscules).
7. Retour : `https://<domaine sans www.>/<segments validés>`, casse des codes et noms conservée.

| Service | Domaine | Chemin |
|---|---|---|
| `wa` | `chat.whatsapp.com` | `/<code>` |
| `wa` | `whatsapp.com` | `/channel/<code>` |
| `dc` | `discord.gg` | `/<code>` |
| `dc` | `discord.com` | `/invite/<code>` |
| `tg` | `t.me` | `/<nom>`, `/+<invitation>`, `/joinchat/<invitation>` |
| `fb` | `facebook.com` | `/groups/<groupe>`, `/<page>` |
| `tt` | `tiktok.com` | `/@<nom>` |
| `ig` | `instagram.com` | `/<nom>` |

| Morceau | Forme |
|---|---|
| `code` WhatsApp | `[A-Za-z0-9_-]{2,64}` |
| `code` Discord | `[A-Za-z0-9-]{2,64}` |
| `nom` Telegram | `[A-Za-z][A-Za-z0-9_]{3,31}` |
| `invitation` Telegram | `[A-Za-z0-9_-]{8,64}` avec **au moins une lettre** (`+22997000000`, `+229-97-00-00-00` : numéros) |
| `groupe`, `page` Facebook | `[A-Za-z0-9._-]{2,100}` |
| `nom` TikTok | `[A-Za-z0-9._]{2,24}` |
| `nom` Instagram | `[A-Za-z0-9._]{1,30}` |

Noms réservés (constante `RESERVES: dict[Service, frozenset[str]]`) :

- `wa` : `share proxy send invite channel`
- `dc` : `share proxy invite oauth2 api login register app channels download`
- `tg` : `share proxy socks joinchat addstickers addemoji addlist addtheme login confirmphone setlanguage invoice
  boost giftcode contact msg_url`
- `fb` (pages **et** groupes ; en plus, tout nom finissant par `.php`, dont `l.php`, `sharer.php`, `profile.php`) :
  `share sharer proxy dialog plugins login logout l r p tr me pg pages people profile groups feed discover create joins
  watch events marketplace messages story stories reel reels gaming help settings friends hashtag search recover reg
  checkpoint flx business ads policies privacy home public`
- `tt` : aucun (l'arobase désigne toujours un profil)
- `ig` : `p reel reels tv s ar qr stories explore accounts direct share proxy about developer directory legal privacy
  help press web api oauth challenge emails session invites`

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_les_six_services` : `Service.choices == [("wa","WhatsApp"), ("dc","Discord"), ("tg","Telegram"),
    ("fb","Facebook"), ("tt","TikTok"), ("ig","Instagram")]`.
  - `test_formes_admises` (paramétré `service, adresse, attendu`) : `normaliser(...) == attendu` **et**
    `normaliser(service, attendu) == attendu`.

    | Service | Adresse | Attendu |
    |---|---|---|
    | wa | `https://chat.whatsapp.com/FauxGroupe123` | identique |
    | wa | `HTTPS://WWW.Chat.WhatsApp.com/FauxGroupe123/?utm=a#b` | `https://chat.whatsapp.com/FauxGroupe123` |
    | wa | `https://www.whatsapp.com/channel/0029VaFaux` | `https://whatsapp.com/channel/0029VaFaux` |
    | dc | `https://discord.gg/faux-groupe` | identique |
    | dc | `https://discord.com/invite/AbC123?event=1` | `https://discord.com/invite/AbC123` |
    | tg | `https://t.me/faux_groupe` | identique |
    | tg | `https://t.me/+AbCdEf123_-4567` | identique |
    | tg | `https://t.me/joinchat/AbCdEf123456` | identique |
    | tg | `https://t.me/faux_bot?start=x` | `https://t.me/faux_bot` |
    | fb | `https://www.facebook.com/groups/faux.groupe/` | `https://facebook.com/groups/faux.groupe` |
    | fb | `https://facebook.com/groups/123456789` | identique |
    | fb | `https://facebook.com/FauxClub-229?ref=share` | `https://facebook.com/FauxClub-229` |
    | tt | `https://www.tiktok.com/@faux.club?_t=abc&_r=1` | `https://tiktok.com/@faux.club` |
    | ig | `https://instagram.com/faux_club/?igsh=abc` | `https://instagram.com/faux_club` |

  - `test_adresse_refusee` (paramétré, une ligne par cas, `pytest.raises(AdresseRefusee)`) :
    - schéma : `http://t.me/faux_groupe`, `t.me/faux_groupe`, `//t.me/faux_groupe`, `javascript:alert(1)`,
      `tg://resolve?domain=faux`, `https:/t.me/faux_groupe`, `https:t.me/faux_groupe`, chaîne vide ;
    - domaine : `https://exemple.com/faux_groupe`, `https://t.me.exemple.com/faux_groupe`,
      `https://exemplet.me/faux_groupe`, `https://m.facebook.com/fauxclub`, `https://l.facebook.com/l.php?u=x`,
      `https://www.www.t.me/faux_groupe`, `https://t.me./faux_groupe`, `https:///t.me/faux_groupe`,
      `https://t%2Eme/faux_groupe`, `https://exemple.com?https://t.me/faux_groupe`,
      `https://exemple.com#@t.me/faux_groupe` ;
    - port et identifiants : `https://t.me:443/faux_groupe`, `https://t.me:8443/faux_groupe`,
      `https://t.me:/faux_groupe`, `https://a@t.me/faux_groupe`, `https://a:b@t.me/faux_groupe`,
      `https://t.me@exemple.com/faux_groupe` ;
    - barre inverse, espace, contrôle, non ASCII : `https://t.me\faux_groupe`,
      `https://exemple.com\@t.me/faux_groupe`, `https://t.me/faux\groupe`, `" https://t.me/faux_groupe"`, la même avec
      espace final, espace interne, `\t`, `\r\n`, `\n` final, `\x00`, `\x7f` ; domaine avec `і` cyrillique
      (`https://dіscord.gg/faux`), signe Kelvin dans `facebooK.com`, chiffre pleine largeur, `?q=é` ;
    - numéros Telegram : `https://t.me/+22997000000`, `https://t.me/+229-97-00-00-00`,
      `https://t.me/joinchat/22997000000`, `https://t.me/22997000000`, `https://t.me/%2B22997000000`,
      `https://t.me/+` ;
    - renvois et noms réservés : `https://facebook.com/l.php?u=https://exemple.com`,
      `https://facebook.com/L.PHP`, `https://facebook.com/sharer.php`, `https://facebook.com/profile.php?id=1`,
      `https://facebook.com/share/abc123`, `https://facebook.com/dialog`,
      `https://facebook.com/v19.0/dialog/oauth`, `https://facebook.com/groups/feed`, `https://t.me/share`,
      `https://t.me/share/url?url=x`, `https://t.me/proxy?server=x`, `https://t.me/socks`,
      `https://t.me/joinchat`, `https://instagram.com/p/abc`, `https://instagram.com/reel`,
      `https://instagram.com/_u/faux`, `https://tiktok.com/link/v2?target=x`, `https://tiktok.com/faux` ;
    - Discord, autorisation et pages : `https://discord.com/oauth2/authorize?client_id=1`,
      `https://discord.com/api/oauth2/authorize?client_id=1`, `https://discord.com/api/invite/abc`,
      `https://discord.com/channels/1/2`, `https://discord.com/faux`, `https://discord.gg/oauth2/authorize`,
      `https://discord.gg/oauth2` ;
    - chemin : `https://t.me`, `https://t.me/`, `https://t.me//faux_groupe`, `https://t.me/faux_groupe//`,
      `https://t.me/faux_groupe/12`, `https://facebook.com/..`, `https://facebook.com/groups/..`,
      `https://instagram.com/.`, `https://facebook.com/groups/%2E%2E`, `https://discord.com/invite/`,
      `https://discord.com/Invite/abc`, `https://chat.whatsapp.com/invite/abc`,
      `https://whatsapp.com/send?phone=22997000000`, `https://wa.me/22997000000`, code de 65 caractères.
  - `test_une_forme_d_un_service_est_refusee_pour_un_autre` :
    `normaliser("wa", "https://discord.gg/faux-groupe")` refusé ; services `"zz"`, `"WA"`, `""` refusés.
  - `test_le_refus_ne_cite_pas_l_adresse` : sur `https://t.me/+22997000000`, `str(erreur)` ne contient ni `22997` ni
    `t.me`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/liens`, `make lint`, `make typecheck` verts ; cocher ; commit
  `feat(api): n'admet que les adresses prévues pour les six services externes`.

---

### Tâche 2 : contrat `joindre`, démonstration et résolution

**Fichiers :**
- Modifier : `apps/api/apps/liens/{contrat,liens,services}.py`, `apps/api/apps/liens/tests/conftest.py`
- Test : `apps/api/apps/liens/tests/test_services.py`

**Interfaces :**
- Consomme : `Service`, `normaliser`, `AdresseRefusee` ; `resoudre()`, `Absent`, `registre.fournisseur()`.
- Produit :

```python
# services.py
def resoudre_service(prefixe: str, code: str, service: str) -> tuple[Lien, Contenu, Service, str] | Absent: ...
#   le dernier élément est l'adresse rendue par normaliser()

# liens.py (démonstration, préfixe « d » : fermé hors local par registre.interdit, rien de plus à écrire)
GROUPES = {
    "wa": "https://chat.whatsapp.com/FAUX-GROUPE-DEMONSTRATION",
    "dc": "https://discord.gg/faux-groupe-demonstration",
}
def joindre(cible: str, service: str) -> str | None: ...   # GROUPES[service] pour « open-national », None sinon
```

Le docstring de `contrat.py` ajoute, à la suite de `trouver` : `joindre` est **facultatif** (absent : aucun service) ;
il rend l'adresse enregistrée du lien **publié** (contrôlé), `None` sinon ; `liens` la normalise avant de rediriger.

Ordre dans `resoudre_service` :

1. `service` correspond à `[A-Za-z]{2}` (vérifié avant la mise en minuscules), puis, en minuscules, est un `Service` ;
   sinon `INTROUVABLE`.
2. `resoudre(prefixe, code)` ; un `Absent` est rendu tel quel (`SUPPRIME` reste 410) et `joindre` n'est pas appelé.
3. `getattr(fournisseur, "joindre", None)` absent, ou rendant `None` : `INTROUVABLE`.
4. `normaliser` ; sur `AdresseRefusee` :
   `journal.error("Lien %s, service %s : adresse refusée", lien, service)`, sans l'adresse ni trace d'exception ;
   `INTROUVABLE`.

`conftest.declarer` gagne `joindre: Callable[[str, str], str | None] | None = None` : posé sur le module factice
seulement s'il est donné.

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - `test_le_lien_d_un_service_est_rendu_normalise` : fournisseur `t` dont `joindre` rend
    `https://www.t.me/faux_groupe?x=1` ; `resoudre_service("T", "OTK3", "TG")` rend le lien, le contenu,
    `Service.TELEGRAM` et `https://t.me/faux_groupe`.
  - `test_joindre_recoit_la_cible_et_le_service_en_minuscules` : arguments reçus `("1", "tg")`.
  - `test_l_adresse_suit_le_fournisseur` : la valeur rendue par `joindre` change entre deux appels, le résultat aussi.
  - `test_service_introuvable` paramétré : `"zz"`, `"w"`, `"aller"`, `""`, `"w\n"`.
  - `test_un_fournisseur_sans_joindre_n_a_aucun_service` : `INTROUVABLE`.
  - `test_sans_lien_publie_introuvable` : `joindre` rend `None`.
  - `test_contenu_indisponible` paramétré (`NON_PUBLIE` → `INTROUVABLE`, `SUPPRIME` → `SUPPRIME`) : `joindre`
    enregistre ses appels, la liste reste vide.
  - `test_une_adresse_invalide_n_est_jamais_rendue` (paramétré : `https://t.me/+22997000000`,
    `https://facebook.com/l.php?u=x`, `http://t.me/faux_groupe`, `https://exemple.com/x`) : `INTROUVABLE` ;
    `caplog.text` contient « adresse refusée » et `t/otk3`, et ni `22997`, ni `l.php`, ni `exemple.com`, ni `://`.
  - `test_les_groupes_de_demonstration` : `open-national` → `wa` et `dc` égaux à `normaliser` de leur valeur, `tg`
    `INTROUVABLE` ; `brouillon` → `INTROUVABLE` ; `retire` → `SUPPRIME`.
  - `test_d_en_production_n_a_pas_de_service` : `settings.FBSE_ENV = "production"` → `INTROUVABLE`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : relancer, tout vert ; `make typecheck` ; cocher ; commit
  `feat(api): résout le lien d'un service externe`.

---

### Tâche 3 : routes à trois parties, redirection et lecture

**Fichiers :**
- Modifier : `apps/api/apps/liens/{views,urls,serializers}.py`
- Test : `apps/api/apps/liens/tests/test_api.py`

**Interfaces :**
- Consomme : `resoudre_service`.
- Produit :

```python
# serializers.py : composants OpenAPI « ServiceExterne » et « LienService » (LienCourt inchangé)
class ServiceExterneSerializer(serializers.Serializer[dict[str, str]]):   # cle, nom
class LienServiceSerializer(LienCourtSerializer):                          # + service = ServiceExterneSerializer()

# views.py
class LireLienServiceView(APIView):   # GET, AllowAny, aucune authentification ; operation_id="lire_lien_service"
def service_externe(request, prefixe, code, service) -> HttpResponse: ...  # remplace le 404 réservé
```

Routes de `urls.py`, toutes sous `sans_cache`, **dans cet ordre** :

1. `liens/<str:prefixe>/<str:code>` (`lire-lien`)
2. `liens/<str:prefixe>/<str:code>/aller` (`aller-lien`)
3. `liens/<str:prefixe>/<str:code>/<str:service>/aller` (`aller-service`)
4. `liens/<str:prefixe>/<str:code>/<str:service>` (`lire-lien-service`, **après** `aller-lien`, avec un commentaire
   d'une ligne qui le dit)

Redirection : `require_safe`, `csrf_exempt` ; 302 vers l'adresse normalisée ; sinon statut seul (404 ou 410, corps
vide). `X-Robots-Tag: noindex, nofollow` sur toutes les réponses de la vue.

Lecture : mêmes champs que `lire_lien`, avec `adresse_courte = f"{SITE_URL}/{prefixe}/{code}/{service}"` (en
minuscules), `page` et `titre` du contenu, **`surtitre` = nom du service** (`Service.label`, dans les deux langues),
`langue` réellement servie pour le titre, `service: {"cle", "nom"}`. Erreurs : `{"detail": …}` 404 ou 410.
L'adresse du groupe n'y figure pas. Le choix de la langue est partagé avec `LireLienView` (une fonction, pas une copie).

- [ ] **Étape 1** : écrire les tests, les voir échouer.
  - Remplacer `test_la_troisieme_partie_repond_404` : paramétré `d/zzzz/wa`, `k/zzzz/wa`, `d/otk3/tg`,
    `d/otk3/zz`, `d/prive/wa`, sur `/aller` : 404, corps vide, `Cache-Control: no-store`.
  - `test_un_service_redirige_en_302` paramétré (`d/otk3/wa`, `D/OTK3/WA` ; GET et HEAD ; `Accept` `*/*`,
    `text/html`) : `Location == GROUPES["wa"]`, `no-store`, `X-Robots-Tag == "noindex, nofollow"`.
  - `test_service_d_un_contenu_supprime_410` : `d/retire/wa` en lecture (`{"detail": "supprime"}`) et sur `/aller`
    (corps vide).
  - `test_lecture_d_un_service` : JSON **égal** à `{"prefixe": "d", "code": "otk3", "adresse_courte":
    "https://fbse.bj/d/otk3/wa", "page": "/demo/composants", "titre": "Open National Tekken 8 — Étape 3",
    "surtitre": "WhatsApp", "langue": "fr", "service": {"cle": "wa", "nom": "WhatsApp"}}` ; `no-store`.
  - `test_lecture_d_un_service_en_anglais_et_casse_ignoree` : `D/OTK3/DC?langue=en` → titre anglais, `langue "en"`,
    `surtitre "Discord"`, `service.cle "dc"`, adresse courte en minuscules.
  - `test_l_adresse_du_groupe_n_est_dans_aucune_lecture` : le corps de `d/otk3/wa` ne contient ni `whatsapp.com` ni
    `FAUX-GROUPE`.
  - `test_aller_n_est_pas_un_service` : `resolve("/api/v1/liens/d/otk3/aller").url_name == "aller-lien"`, et la
    requête rend 302 vers `/demo/composants`.
  - `test_une_adresse_invalide_repond_404` : fournisseur factice rendant `https://t.me/+22997000000` ; lecture et
    `/aller` en 404, sans `Location`, `22997` absent des corps et de `caplog.text`.
  - Étendre `test_d_en_production_404` à `/wa` et `/wa/aller`, et `test_les_routes_du_proxy_refusent_un_post`
    (déjà `d/otk3/wa/aller`, à garder : 405).
  - `test_la_lecture_d_un_service_ne_fait_qu_une_requete` : `django_assert_num_queries(1)`.
- [ ] **Étape 2** : implémenter.
- [ ] **Étape 3** : `make test-cible T=apps/api/apps/liens`, `make typecheck`, `make lint` verts ; cocher ; commit
  `feat(api): redirige et décrit les liens à trois parties`.

---

### Tâche 4 : fichiers générés et tests de bout en bout

**Fichiers :**
- Modifier (générés) : `apps/api/openapi.yaml`, `apps/web/src/api/schema.d.ts`
- Test : `apps/web/e2e/tests/liens.spec.ts`

**Interfaces :**
- Produit (lu par le lot 7) : `paths['/api/v1/liens/{prefixe}/{code}/{service}']`, `components['schemas']['LienService']`
  (`LienCourt` et `service: { cle: string; nom: string }`). Démonstration : `/d/otk3/wa` et `/d/otk3/dc` publiés,
  `/d/otk3/tg` absent.

- [ ] **Étape 1** : `make generate` ; le diff ne fait qu'**ajouter** un chemin et les deux composants (`LienCourt` et
  `/api/v1/liens/{prefixe}/{code}` inchangés ; aucun chemin `/aller`). Puis `make typecheck`.
- [ ] **Étape 2** : dans `liens.spec.ts`, remplacer le test « la troisième partie est réservée » par les tests
  ci-dessous (tous avec `request` et `sansRedirection`, **jamais** `page.goto` sur un lien de service publié). Ne pas
  employer `/k/tkc/wa` comme 404 : ce lien existera dès le lot 6 et ferait échouer la CI ; `/k/zzzz/wa` reste vrai.
  - « un lien de service redirige hors du site, sans cache ni référencement » : `/d/otk3/wa` et `/D/OTK3/WA`, en `get`
    et `head` : 302, `location` égale à `https://chat.whatsapp.com/FAUX-GROUPE-DEMONSTRATION`,
    `cache-control == no-store`, `x-robots-tag == noindex, nofollow`.
  - « un service absent, inconnu ou non publié donne la 404 du site » : `/d/otk3/tg`, `/d/otk3/zz`, `/d/prive/wa`,
    `/d/zzzz/wa`, `/k/zzzz/wa` : 404, `content-type` `text/html`, corps avec `c-404__titre`, sans `"detail"`, sans
    `location`. Si la page rendue pour trois segments n'est pas la 404 du site, le signaler (`proxy.ts` est au lot 7).
  - « le service d'un contenu supprimé répond 410 » : `/d/retire/wa`.
  - « l'API décrit un lien de service sans son adresse » : `/api/v1/liens/d/otk3/wa` : 200,
    `service` égal à `{ cle: 'wa', nom: 'WhatsApp' }`, `adresse_courte` finissant par `/d/otk3/wa`, corps sans
    `whatsapp.com`.
- [ ] **Étape 3** : `make e2e-fixtures`, puis `make e2e ARGS="tests/liens.spec.ts"` (jeton e2e du superviseur).
- [ ] **Étape 4** : `make lint` ; cocher ; commit
  `feat(web): publie le contrat des liens de service et les teste de bout en bout`, puis `make check-generated`.

---

### Tâche 5 : vérification du lot

**Fichiers :** aucun nouveau (corrections éventuelles dans les fichiers du lot).

- [ ] `make lint` et `make typecheck` verts.
- [ ] `make test-cible T="apps/api/apps/liens apps/web/src/api apps/web/src/proxy.test.ts"`.
- [ ] `make coverage-diff BASE=feature/lieux-communautes` : 100 % du code modifié.
- [ ] `make check-generated` et `make migrations-check` (aucune migration attendue).
- [ ] e2e : `make e2e-fixtures`, puis `make e2e ARGS="tests/liens.spec.ts"`, avec le jeton e2e du superviseur. Le reste
  est laissé à la CI.
- [ ] Contrôle visuel : sans objet (aucune page ni composant nouveau).
- [ ] Périmètre : `make devteam-perimetre LOT=1-liens-externes PLAN=docs/superpowers/plans/lieux-communautes/1-liens-externes.md BASE=origin/feature/lieux-communautes` ;
  attendu : « Périmètre OK » (une ligne `HORS PÉRIMÈTRE` est corrigée ou signalée, jamais le plan modifié pour la faire
  disparaître).
- [ ] Rapport final : `Statut: DONE|PARTIAL|BLOCKED`, tâches, commits, commandes et résultats, points à signaler.
