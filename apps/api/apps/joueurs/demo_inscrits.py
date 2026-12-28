"""Les joueurs fictifs qui remplissent les tournois : tous majeurs et affichables, avec les photos de démonstration à
tour de rôle. Chargés seulement par la démonstration des inscriptions et par leurs teams, jamais par celle des joueurs.
"""

from typing import NamedTuple

from django.utils.text import slugify

from apps.images.demo import NUMEROS, photo_demo
from apps.jeux import demo as demo_jeux
from apps.jeux.models import Jeu
from apps.joueurs.models import Joueur
from apps.joueurs.services import DonneesJoueur, enregistrer_joueur


class Inscrit(NamedTuple):
    pseudo: str
    prenom: str
    nom: str
    departement: str
    jeux: tuple[str, ...]  # slugs, le premier en tête


# Inventés. Les 31 premiers composent les teams MLBB
INSCRITS: tuple[Inscrit, ...] = (
    Inscrit("Harmattan07", "Aïcha", "Adandé", "littoral", ("mlbb",)),
    Inscrit("BaobabX", "Fiacre", "Ahissou", "oueme", ("mlbb",)),
    Inscrit("Pirogue_229", "Inès", "Aïtchédji", "borgou", ("mlbb", "tekken-8")),
    Inscrit("KolaNoir", "Gaël", "Akplogan", "zou", ("mlbb",)),
    Inscrit("Lagune_Z", "Ornella", "Alapini", "atlantique", ("mlbb",)),
    Inscrit("Mangue_Pro", "Ulrich", "Atchadé", "collines", ("mlbb", "street-fighter-6")),
    Inscrit("Savane21", "Murielle", "Avocè", "mono", ("mlbb",)),
    Inscrit("Calebasse_X", "Jospin", "Bio", "couffo", ("mlbb",)),
    Inscrit("Tamtam_GG", "Estelle", "Boko", "donga", ("mlbb",)),
    Inscrit("Ravin_77", "Parfait", "Dègla", "atacora", ("mlbb", "clash-royale")),
    Inscrit("Cauri_MLB", "Latifa", "Dohou", "alibori", ("mlbb",)),
    Inscrit("Fromager9", "Arsène", "Fagla", "plateau", ("mlbb",)),
    Inscrit("Igname_Turbo", "Vanessa", "Gbaguidi", "littoral", ("mlbb",)),
    Inscrit("Ananas_Vif", "Thibaut", "Gnansounou", "oueme", ("mlbb",)),
    Inscrit("Palmier_404", "Rosine", "Hinson", "borgou", ("mlbb", "ea-fc-27")),
    Inscrit("Balafon_K", "Boni", "Imorou", "alibori", ("mlbb",)),
    Inscrit("Termite_GG", "Farida", "Kora", "atacora", ("mlbb",)),
    Inscrit("Argile_13", "Médard", "Lokonon", "collines", ("mlbb",)),
    Inscrit("Sahel_Fox", "Peggy", "Montcho", "zou", ("mlbb",)),
    Inscrit("Moringa_X", "Ghislain", "Nouatin", "couffo", ("mlbb",)),
    Inscrit("Kapok_58", "Ariane", "Padonou", "atlantique", ("mlbb", "efootball")),
    Inscrit("Marigot_Z", "Wassi", "Salifou", "donga", ("mlbb",)),
    Inscrit("Teck_Rapide", "Odile", "Sossa", "mono", ("mlbb",)),
    Inscrit("Cascade_31", "Régis", "Tohoundjo", "plateau", ("mlbb",)),
    Inscrit("Papaye_Max", "Sylvia", "Tossa", "littoral", ("mlbb",)),
    Inscrit("Niébé_Kid", "Aubin", "Yessoufou", "oueme", ("mlbb",)),
    Inscrit("Braise_90", "Chimène", "Zinflou", "zou", ("mlbb", "tekken-8")),
    Inscrit("Ocre_Loup", "Florent", "Adihou", "atlantique", ("mlbb",)),
    Inscrit("Liane_Z7", "Nafissath", "Alassane", "borgou", ("mlbb",)),
    Inscrit("Gombo_Ace", "Prosper", "Bankolé", "plateau", ("mlbb",)),
    Inscrit("Varan_66", "Solange", "Dénon", "collines", ("mlbb",)),
    Inscrit("Orage_Bleu", "Kevin", "Agonsou", "littoral", ("tekken-8",)),
    Inscrit("Pilon_X", "Mariette", "Ayi", "atlantique", ("street-fighter-6",)),
    Inscrit("Rafale229", "Didier", "Bada", "oueme", ("ea-fc-27",)),
    Inscrit("Foudre_Z", "Yvette", "Cakpo", "zou", ("efootball",)),
    Inscrit("Cobra_44", "Hervé", "Dakpo", "collines", ("clash-royale",)),
    Inscrit("Faucon_GG", "Josiane", "Ganiou", "borgou", ("tekken-8", "street-fighter-6")),
    Inscrit("Comète_12", "Lionel", "Gbénou", "mono", ("street-fighter-6",)),
    Inscrit("Typhon_X", "Armande", "Hountondji", "littoral", ("ea-fc-27", "efootball")),
    Inscrit("Sirocco7", "Patrice", "Idrissou", "donga", ("efootball",)),
    Inscrit("Quartz_Kid", "Nadia", "Kpossou", "couffo", ("clash-royale",)),
    Inscrit("Éclair_88", "Serge", "Lalèyè", "plateau", ("tekken-8",)),
    Inscrit("Granit_Z", "Bernice", "Mensah", "atlantique", ("ea-fc-27",)),
    Inscrit("Nuage_GG", "Thierry", "Noudéhou", "oueme", ("street-fighter-6", "tekken-8")),
    Inscrit("Volcan_05", "Clarisse", "Osséni", "alibori", ("efootball",)),
    Inscrit("Zébu_Turbo", "Rachad", "Sabi", "atacora", ("clash-royale",)),
    Inscrit("Lynx_Pro", "Colette", "Sovi", "littoral", ("tekken-8",)),
    Inscrit("Aigle_19", "Mathias", "Tidjani", "borgou", ("ea-fc-27",)),
    Inscrit("Jaguar_X", "Félicité", "Vigan", "zou", ("street-fighter-6",)),
    Inscrit("Onyx_33", "Gildas", "Wanvoegbe", "collines", ("efootball",)),
    Inscrit("Tonnerre_B", "Huguette", "Yovo", "mono", ("clash-royale",)),
    Inscrit("Phénix_72", "Ibrahim", "Zannou", "couffo", ("tekken-8", "ea-fc-27")),
    Inscrit("Koudou_GG", "Pélagie", "Adjaho", "plateau", ("street-fighter-6",)),
    Inscrit("Saphir_Z", "Romain", "Agué", "littoral", ("ea-fc-27",)),
    Inscrit("Buffle_08", "Aurore", "Assavèdo", "atlantique", ("efootball",)),
    Inscrit("Météore_X", "Cyriaque", "Dandjinou", "oueme", ("clash-royale",)),
    Inscrit("Cyclone_41", "Flora", "Ekué", "littoral", ("tekken-8",)),
    Inscrit("Panthère_K", "Gontran", "Fanou", "zou", ("street-fighter-6",)),
    Inscrit("Rubis_27", "Hortense", "Glèlè", "collines", ("ea-fc-27",)),
    Inscrit("Héron_Vif", "Innocent", "Houndété", "borgou", ("efootball",)),
    Inscrit("Silex_99", "Judith", "Kinninvo", "mono", ("clash-royale",)),
    Inscrit("Ibis_Pro", "Léandre", "Metonou", "donga", ("tekken-8",)),
    Inscrit("Python_06", "Monique", "Ogoudélé", "alibori", ("street-fighter-6", "clash-royale")),
    Inscrit("Braco_X", "Narcisse", "Quénum", "atacora", ("ea-fc-27",)),
    Inscrit("Ébène_55", "Pauline", "Gnimadi", "atlantique", ("efootball",)),
    Inscrit("Caïman_GG", "Quentin", "Tchibozo", "couffo", ("clash-royale",)),
    Inscrit("Ambre_14", "Raïssa", "Toffa", "plateau", ("tekken-8",)),
    Inscrit("Mistral_Z", "Symphorien", "Vodouhè", "littoral", ("street-fighter-6",)),
    Inscrit("Corail_23", "Tatiana", "Adoukonou", "oueme", ("ea-fc-27",)),
    Inscrit("Falaise_X", "Urbain", "Bello", "borgou", ("efootball",)),
    Inscrit("Girafe_61", "Viviane", "Chabi", "donga", ("clash-royale",)),
    Inscrit("Zéphyr_GG", "Wilfrid", "Dansi", "zou", ("tekken-8",)),
    Inscrit("Basalte_3", "Yasmine", "Gnacadja", "atlantique", ("street-fighter-6",)),
    Inscrit("Tigre_Pro", "Alphonse", "Hazoumè", "collines", ("ea-fc-27",)),
    Inscrit("Loutre_80", "Brigitte", "Kakaï", "mono", ("efootball",)),
    Inscrit("Cristal_X", "Constant", "Lawani", "oueme", ("clash-royale",)),
    Inscrit("Gecko_47", "Delphine", "Moussa", "alibori", ("tekken-8",)),
    Inscrit("Sable_Z", "Edgard", "Nassirou", "atacora", ("street-fighter-6",)),
    Inscrit("Toucan_92", "Fernande", "Ouorou", "borgou", ("ea-fc-27",)),
    Inscrit("Vortex_GG", "Gaston", "Seidou", "littoral", ("efootball",)),
)


def charger() -> list[Joueur]:
    """Dans l'ordre d'INSCRITS. Relançable : un joueur est retrouvé par son adresse et laissé tel quel."""
    slugs = [slugify(inscrit.pseudo) for inscrit in INSCRITS]
    joueurs = {joueur.slug: joueur for joueur in Joueur.objects.filter(slug__in=slugs)}
    absents = [
        (rang, slug, inscrit)
        for rang, (slug, inscrit) in enumerate(zip(slugs, INSCRITS, strict=True))
        if slug not in joueurs
    ]
    if absents:
        demo_jeux.charger()
        jeux = {jeu.slug: jeu for jeu in Jeu.objects.all()}
        for rang, slug, inscrit in absents:
            joueurs[slug] = enregistrer_joueur(
                DonneesJoueur(
                    pseudo=inscrit.pseudo,
                    prenom=inscrit.prenom,
                    nom=inscrit.nom,
                    mineur=False,
                    masque=False,
                    image=photo_demo(NUMEROS[rang % len(NUMEROS)]),
                    departement=inscrit.departement,
                    jeux=[jeux[jeu] for jeu in inscrit.jeux],
                )
            )
    return [joueurs[slug] for slug in slugs]
