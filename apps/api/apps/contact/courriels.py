"""Les deux e-mails d'un message, en texte seul : rien à échapper. Le sujet ne contient aucune saisie."""

from django.utils import timezone

from apps.contact.models import Coordonnees, Destinataire, Message, Objet
from apps.courriel.models import EnvoiCourriel
from apps.courriel.services import envoyer_courriel

ADRESSE_DE_REPLI = "contact@fbse.bj"

# (sujet, corps), dans la langue de l'envoi. L'accusé ne reprend ni le nom ni le message : l'adresse saisie peut être
# celle d'un tiers, à qui la route ne doit pas servir à écrire un texte libre.
ACCUSES = {
    "fr": (
        "FBSE — votre message a bien été reçu ({reference})",
        "Bonjour,\n"
        "Votre message a bien été reçu sous la référence {reference}.\n"
        "Nous répondons sous cinq jours ouvrés.\n"
        "Fédération Béninoise des Sports Électroniques",
    ),
    "en": (
        "FBSE — your message has been received ({reference})",
        "Hello,\n"
        "Your message has been received under reference {reference}.\n"
        "We reply within five working days.\n"
        "Benin Esports Federation",
    ),
}


def adresse_de_l_objet(objet: str) -> str:
    """Adresse de l'objet, sinon adresse par défaut, sinon celle des coordonnées : un message a toujours un lecteur."""
    lignes = dict(Destinataire.objects.filter(objet__in=[objet, ""]).values_list("objet", "courriel"))
    coordonnees = Coordonnees.objects.first()
    return lignes.get(objet) or lignes.get("") or (coordonnees and coordonnees.courriel) or ADRESSE_DE_REPLI


def _pour_la_federation(message: Message) -> tuple[str, str, str]:
    """(sujet, texte, adresse de réponse). Un signalement ne transmet que sa référence et sa date."""
    entete = [
        f"Référence : {message.reference}",
        f"Reçu le : {timezone.localtime(message.recu_le):%d/%m/%Y %H:%M}",
    ]
    if message.objet == Objet.SIGNALEMENT:
        return f"Signalement — {message.reference}", "\n".join(entete), ""
    libelle = Objet(message.objet).label
    lignes = [*entete, f"Objet : {libelle}", f"Nom : {message.nom}", f"Adresse : {message.courriel}"]
    if message.media:
        lignes.append(f"Média : {message.media}")
    lignes += [f"Langue : {message.langue}", "", message.message]
    return f"[Contact] {libelle} — {message.reference}", "\n".join(lignes), message.courriel


def envoyer(message: Message) -> list[EnvoiCourriel]:
    """Met en file l'e-mail à la fédération et l'accusé, repris pendant trois jours s'ils échouent."""
    sujet, texte, repondre_a = _pour_la_federation(message)
    sujet_accuse, texte_accuse = (gabarit.format(reference=message.reference) for gabarit in ACCUSES[message.langue])
    return [
        envoyer_courriel(
            adresse_de_l_objet(message.objet),
            "contact_federation",
            sujet,
            texte,
            repondre_a=repondre_a,
            persistant=True,
        ),
        envoyer_courriel(message.courriel, "contact_accuse", sujet_accuse, texte_accuse, persistant=True),
    ]
