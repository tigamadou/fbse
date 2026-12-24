"""Les associations affiliées de la maquette, sans logo."""

from apps.associations.models import Association

# slug, sigle, nom, ville
ASSOCIATIONS = [
    ("gaming-universitaire-abomey-calavi", "AGU", "Gaming Universitaire d'Abomey-Calavi", "Abomey-Calavi"),
    ("cotonou-esports-club", "CEC", "Cotonou Esports Club", "Cotonou"),
    ("parakou-gamers-association", "PGA", "Parakou Gamers Association", "Parakou"),
    ("ouidah-e-sport", "OES", "Ouidah E-Sport", "Ouidah"),
    ("porto-novo-fighting-club", "PFC", "Porto-Novo Fighting Club", "Porto-Novo"),
    ("natitingou-mobile-league", "NML", "Natitingou Mobile League", "Natitingou"),
]


def charger() -> None:
    for slug, sigle, nom, ville in ASSOCIATIONS:
        Association.objects.update_or_create(slug=slug, defaults={"sigle": sigle, "nom": nom, "ville": ville})
