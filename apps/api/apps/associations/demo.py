"""Les associations affiliées de la maquette, sans logo."""

from apps.associations.models import Association

# slug, sigle, nom, ville, département
ASSOCIATIONS = [
    ("gaming-universitaire-abomey-calavi", "AGU", "Gaming Universitaire d'Abomey-Calavi", "Abomey-Calavi", "atlantique"),
    ("cotonou-esports-club", "CEC", "Cotonou Esports Club", "Cotonou", "littoral"),
    ("parakou-gamers-association", "PGA", "Parakou Gamers Association", "Parakou", "borgou"),
    ("ouidah-e-sport", "OES", "Ouidah E-Sport", "Ouidah", "atlantique"),
    ("porto-novo-fighting-club", "PFC", "Porto-Novo Fighting Club", "Porto-Novo", "oueme"),
    ("natitingou-mobile-league", "NML", "Natitingou Mobile League", "Natitingou", "atacora"),
]


def charger() -> None:
    for slug, sigle, nom, ville, departement in ASSOCIATIONS:
        champs = {"sigle": sigle, "nom": nom, "ville": ville, "departement": departement}
        Association.objects.update_or_create(slug=slug, defaults=champs)
