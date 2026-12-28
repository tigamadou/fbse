import pytest

from apps.liens.externes import RESERVES, AdresseRefusee, Service, normaliser


def test_les_six_services() -> None:
    assert Service.choices == [
        ("wa", "WhatsApp"),
        ("dc", "Discord"),
        ("tg", "Telegram"),
        ("fb", "Facebook"),
        ("tt", "TikTok"),
        ("ig", "Instagram"),
    ]


@pytest.mark.parametrize(
    ("service", "adresse", "attendu"),
    [
        ("wa", "https://chat.whatsapp.com/FauxGroupe123", "https://chat.whatsapp.com/FauxGroupe123"),
        ("wa", "HTTPS://WWW.Chat.WhatsApp.com/FauxGroupe123/?utm=a#b", "https://chat.whatsapp.com/FauxGroupe123"),
        ("wa", "https://www.whatsapp.com/channel/0029VaFaux", "https://whatsapp.com/channel/0029VaFaux"),
        ("dc", "https://discord.gg/faux-groupe", "https://discord.gg/faux-groupe"),
        ("dc", "https://discord.com/invite/AbC123?event=1", "https://discord.com/invite/AbC123"),
        ("tg", "https://t.me/faux_groupe", "https://t.me/faux_groupe"),
        ("tg", "https://t.me/+AbCdEf123_-4567", "https://t.me/+AbCdEf123_-4567"),
        ("tg", "https://t.me/joinchat/AbCdEf123456", "https://t.me/joinchat/AbCdEf123456"),
        ("tg", "https://t.me/faux_bot?start=x", "https://t.me/faux_bot"),
        ("fb", "https://www.facebook.com/groups/faux.groupe/", "https://facebook.com/groups/faux.groupe"),
        ("fb", "https://facebook.com/groups/123456789", "https://facebook.com/groups/123456789"),
        ("fb", "https://facebook.com/FauxClub-229?ref=share", "https://facebook.com/FauxClub-229"),
        ("tt", "https://www.tiktok.com/@faux.club?_t=abc&_r=1", "https://tiktok.com/@faux.club"),
        ("ig", "https://instagram.com/faux_club/?igsh=abc", "https://instagram.com/faux_club"),
    ],
)
def test_formes_admises(service: str, adresse: str, attendu: str) -> None:
    assert normaliser(service, adresse) == attendu
    assert normaliser(service, attendu) == attendu


REFUSEES = {
    "schema": [
        ("tg", "http://t.me/faux_groupe"),
        ("tg", "t.me/faux_groupe"),
        ("tg", "//t.me/faux_groupe"),
        ("tg", "javascript:alert(1)"),
        ("tg", "tg://resolve?domain=faux"),
        ("tg", "https:/t.me/faux_groupe"),
        ("tg", "https:t.me/faux_groupe"),
        ("tg", ""),
    ],
    "domaine": [
        ("tg", "https://exemple.com/faux_groupe"),
        ("tg", "https://t.me.exemple.com/faux_groupe"),
        ("tg", "https://exemplet.me/faux_groupe"),
        ("fb", "https://m.facebook.com/fauxclub"),
        ("fb", "https://l.facebook.com/l.php?u=x"),
        ("tg", "https://www.www.t.me/faux_groupe"),
        ("tg", "https://t.me./faux_groupe"),
        ("tg", "https:///t.me/faux_groupe"),
        ("tg", "https://t%2Eme/faux_groupe"),
        ("tg", "https://exemple.com?https://t.me/faux_groupe"),
        ("tg", "https://exemple.com#@t.me/faux_groupe"),
    ],
    "port et identifiants": [
        ("tg", "https://t.me:443/faux_groupe"),
        ("tg", "https://t.me:8443/faux_groupe"),
        ("tg", "https://t.me:/faux_groupe"),
        ("tg", "https://a@t.me/faux_groupe"),
        ("tg", "https://a:b@t.me/faux_groupe"),
        ("tg", "https://t.me@exemple.com/faux_groupe"),
    ],
    "caractere": [
        ("tg", "https://t.me\\faux_groupe"),
        ("tg", "https://exemple.com\\@t.me/faux_groupe"),
        ("tg", "https://t.me/faux\\groupe"),
        ("tg", " https://t.me/faux_groupe"),
        ("tg", "https://t.me/faux_groupe "),
        ("tg", "https://t.me/faux groupe"),
        ("tg", "https://t.me/faux\tgroupe"),
        ("tg", "https://t.me/faux\r\ngroupe"),
        ("tg", "https://t.me/faux_groupe\n"),
        ("tg", "https://t.me/faux_groupe\x00"),
        ("tg", "https://t.me/faux_groupe\x7f"),
        ("dc", "https://d\u0456scord.gg/faux"),
        ("fb", "https://faceboo\u212a.com/fauxclub"),
        ("tg", "https://t.me/faux_groupe\uff11"),
        ("tg", "https://t.me/faux_groupe?q=\u00e9"),
    ],
    "numero telegram": [
        ("tg", "https://t.me/+22997000000"),
        ("tg", "https://t.me/+229-97-00-00-00"),
        ("tg", "https://t.me/joinchat/22997000000"),
        ("tg", "https://t.me/22997000000"),
        ("tg", "https://t.me/%2B22997000000"),
        ("tg", "https://t.me/+"),
    ],
    "renvoi et nom reserve": [
        ("fb", "https://facebook.com/l.php?u=https://exemple.com"),
        ("fb", "https://facebook.com/L.PHP"),
        ("fb", "https://facebook.com/sharer.php"),
        ("fb", "https://facebook.com/profile.php?id=1"),
        ("fb", "https://facebook.com/share/abc123"),
        ("fb", "https://facebook.com/dialog"),
        ("fb", "https://facebook.com/v19.0/dialog/oauth"),
        ("fb", "https://facebook.com/groups/feed"),
        ("tg", "https://t.me/share"),
        ("tg", "https://t.me/share/url?url=x"),
        ("tg", "https://t.me/proxy?server=x"),
        ("tg", "https://t.me/socks"),
        ("tg", "https://t.me/joinchat"),
        ("ig", "https://instagram.com/p/abc"),
        ("ig", "https://instagram.com/reel"),
        ("ig", "https://instagram.com/_u/faux"),
        ("tt", "https://tiktok.com/link/v2?target=x"),
        ("tt", "https://tiktok.com/faux"),
    ],
    "discord": [
        ("dc", "https://discord.com/oauth2/authorize?client_id=1"),
        ("dc", "https://discord.com/api/oauth2/authorize?client_id=1"),
        ("dc", "https://discord.com/api/invite/abc"),
        ("dc", "https://discord.com/channels/1/2"),
        ("dc", "https://discord.com/faux"),
        ("dc", "https://discord.gg/oauth2/authorize"),
        ("dc", "https://discord.gg/oauth2"),
    ],
    "chemin": [
        ("tg", "https://t.me"),
        ("tg", "https://t.me/"),
        ("tg", "https://t.me//faux_groupe"),
        ("tg", "https://t.me/faux_groupe//"),
        ("tg", "https://t.me/faux_groupe/12"),
        ("fb", "https://facebook.com/.."),
        ("fb", "https://facebook.com/groups/.."),
        ("ig", "https://instagram.com/."),
        ("fb", "https://facebook.com/groups/%2E%2E"),
        ("dc", "https://discord.com/invite/"),
        ("dc", "https://discord.com/Invite/abc"),
        ("wa", "https://chat.whatsapp.com/invite/abc"),
        ("wa", "https://whatsapp.com/send?phone=22997000000"),
        ("wa", "https://wa.me/22997000000"),
        ("wa", "https://chat.whatsapp.com/" + "a" * 65),
    ],
}


@pytest.mark.parametrize(
    ("service", "adresse"),
    [pytest.param(*cas, id=f"{famille}-{cas[1]!r}") for famille, liste in REFUSEES.items() for cas in liste],
)
def test_adresse_refusee(service: str, adresse: str) -> None:
    with pytest.raises(AdresseRefusee):
        normaliser(service, adresse)


@pytest.mark.parametrize(
    ("service", "adresse"),
    [
        ("wa", "https://discord.gg/faux-groupe"),
        ("zz", "https://t.me/faux_groupe"),
        ("WA", "https://chat.whatsapp.com/FauxGroupe123"),
        ("", "https://t.me/faux_groupe"),
    ],
)
def test_une_forme_d_un_service_est_refusee_pour_un_autre(service: str, adresse: str) -> None:
    with pytest.raises(AdresseRefusee):
        normaliser(service, adresse)


def test_le_refus_ne_cite_pas_l_adresse() -> None:
    with pytest.raises(AdresseRefusee) as erreur:
        normaliser("tg", "https://t.me/+22997000000")

    assert "22997" not in str(erreur.value)
    assert "t.me" not in str(erreur.value)


# Recopiés du plan, jamais lus dans `RESERVES` : un nom retiré du code doit faire échouer les tests
NOMS_RESERVES = {
    "wa": "share proxy send invite channel",
    "dc": "share proxy invite oauth2 api login register app channels download",
    "tg": (
        "share proxy socks joinchat addstickers addemoji addlist addtheme login confirmphone setlanguage invoice "
        "boost giftcode contact msg_url"
    ),
    "fb": (
        "share sharer proxy dialog plugins login logout l r p tr me pg pages people profile groups feed discover "
        "create joins watch events marketplace messages story stories reel reels gaming help settings friends "
        "hashtag search recover reg checkpoint flx business ads policies privacy home public"
    ),
    "tt": "",
    "ig": (
        "p reel reels tv s ar qr stories explore accounts direct share proxy about developer directory legal "
        "privacy help press web api oauth challenge emails session invites"
    ),
}

# Les formes qu'un nom ordinaire suit : seule la réservation justifie le refus
DEBUTS_ADMIS = {
    "wa": ("https://chat.whatsapp.com/", "https://whatsapp.com/channel/"),
    "dc": ("https://discord.gg/", "https://discord.com/invite/"),
    "tg": ("https://t.me/",),
    "fb": ("https://facebook.com/", "https://facebook.com/groups/"),
    "ig": ("https://instagram.com/",),
}


# Attrape aussi `l`, `r` et `p` de Facebook, que la longueur minimale refuse avant la réservation
def test_les_noms_reserves_sont_ceux_du_plan() -> None:
    assert {Service(service): frozenset(noms.split()) for service, noms in NOMS_RESERVES.items()} == RESERVES


@pytest.mark.parametrize(
    ("service", "adresse"),
    [
        (service, debut + nom)
        for service, debuts in DEBUTS_ADMIS.items()
        for debut in debuts
        for nom in NOMS_RESERVES[service].split()
    ],
)
def test_nom_reserve_refuse(service: str, adresse: str) -> None:
    with pytest.raises(AdresseRefusee):
        normaliser(service, adresse)


@pytest.mark.parametrize(
    ("service", "adresse"),
    [
        ("wa", "https://chat.whatsapp.com/SHARE"),
        ("dc", "https://discord.gg/Login"),
        ("tg", "https://t.me/AddStickers"),
        ("fb", "https://facebook.com/groups/FEED"),
        ("ig", "https://instagram.com/Explore"),
    ],
)
def test_nom_reserve_refuse_quelle_que_soit_la_casse(service: str, adresse: str) -> None:
    with pytest.raises(AdresseRefusee):
        normaliser(service, adresse)
