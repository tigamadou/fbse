"""Partenaires fictifs : le dépôt est public, aucune organisation réelle n'y est nommée."""

from apps.partenaires.models import Partenaire
from apps.partenaires.services import DonneesPartenaire, enregistrer_partenaire

# nom, niveau, chemin sous example.org (vide : pas de lien), descriptions fr et en : dans l'ordre d'affichage
PARTENAIRES = [
    ("Ministère de tutelle (démo)", "institutions", "tutelle", "Tutelle ministérielle", "Supervising ministry"),
    ("Comité sportif (démo)", "federations", "comite", "Partenaire associé", "Associate partner"),
    ("Instance internationale (démo)", "federations", "instance", "Affiliation mondiale", "World affiliation"),
    (
        "Confédération régionale (démo)",
        "federations",
        "confederation",
        "Affiliation continentale",
        "Continental affiliation",
    ),
    ("Opérateur mobile (démo)", "officiels", "operateur", "Connectivité des tournois", "Tournament connectivity"),
    ("Équipementier (démo)", "officiels", "equipementier", "Équipement des postes", "Gaming station equipment"),
    (
        "Agence du numérique (démo)",
        "institutions",
        "agence-numerique",
        "Soutien institutionnel",
        "Institutional support",
    ),
    ("Ville partenaire (démo)", "institutions", "ville", "Mise à disposition des lieux", "Venue provision"),
    ("Banque partenaire (démo)", "officiels", "banque", "Dotations des circuits", "Circuit prize money"),
    ("Média national (démo)", "officiels", "media", "Couverture éditoriale", "Editorial coverage"),
    ("Cybercafé partenaire (démo)", "locaux", "cybercafe", "Lieu partenaire", "Partner venue"),
    ("Centre culturel (démo)", "locaux", "centre-culturel", "Accueil d'événements", "Event hosting"),
    ("Université partenaire (démo)", "locaux", "universite", "Partenariat universitaire", "University partnership"),
    ("Salle de jeu (démo)", "locaux", "", "Lieu partenaire", "Partner venue"),
]


def charger() -> None:
    for ordre, (nom, niveau, chemin, description_fr, description_en) in enumerate(PARTENAIRES, start=1):
        existant = Partenaire.objects.filter(nom=nom).first()
        donnees = DonneesPartenaire(
            nom=nom,
            niveau=niveau,
            description_fr=description_fr,
            description_en=description_en,
            lien=f"https://example.org/{chemin}" if chemin else "",
            ordre=ordre,
            image=None if existant is None else existant.image,
        )
        enregistrer_partenaire(donnees, existant)
