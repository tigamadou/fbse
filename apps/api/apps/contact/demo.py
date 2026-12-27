"""Contact de démonstration : coordonnées, destinataires et questions fréquentes. Relançable."""

from apps.contact.models import Question
from apps.contact.services import enregistrer_coordonnees, enregistrer_question, regler_destinataire

# L'adresse par défaut, puis une boîte fictive par objet particulier
DESTINATAIRES = {
    "": "contact@fbse.bj",
    "presse": "presse@fbse.test",
    "partenariat": "partenariat@fbse.test",
    "affiliation": "affiliation@fbse.test",
    "tournoi": "tournoi@fbse.test",
    "referencement": "referencement@fbse.test",
    "signalement": "signalement@fbse.test",
}

# (question, question en anglais, réponse, réponse en anglais), dans l'ordre d'affichage.
# Aucune fonction absente du site.
QUESTIONS = [
    (
        "Combien coûte l'inscription à un tournoi ?",
        "How much does it cost to enter a tournament?",
        "Rien. Les services de la FBSE sont gratuits.",
        "Nothing. FBSE services are free.",
    ),
    (
        "Comment faire homologuer mon tournoi ?",
        "How can I get my tournament sanctioned?",
        "Écrivez-nous avec l'objet Organisation d'un tournoi, en précisant le jeu, la date et le lieu.",
        "Write to us using the Tournament organisation subject, with the game, date and venue.",
    ),
    (
        "Comment affilier mon association ?",
        "How can my association join?",
        "Écrivez-nous avec l'objet Affiliation d'une association.",
        "Write to us using the Association affiliation subject.",
    ),
    (
        "Mon enfant de 14 ans peut-il participer ?",
        "Can my 14-year-old child take part?",
        "La participation d'un mineur demande l'accord d'un responsable légal. Écrivez-nous pour connaître les "
        "conditions.",
        "A minor needs the consent of a legal guardian. Write to us for the conditions.",
    ),
    (
        "Comment intégrer une sélection nationale ?",
        "How do I join a national team?",
        "La méthode de sélection est publiée sur la fiche de chaque sélection.",
        "The selection method is published on each team's page.",
    ),
]


def charger() -> None:
    enregistrer_coordonnees(
        siege_fr="Siège de la fédération (démo), Cotonou",
        siege_en="Federation headquarters (demo), Cotonou",
        courriel="contact@fbse.bj",
        telephone="+229 01 21 00 00 00",
        horaires_fr="Lun.–ven. 9 h – 17 h",
        horaires_en="Mon–Fri 9 am – 5 pm",
        latitude=6.37,
        longitude=2.39,
    )
    for objet, courriel in DESTINATAIRES.items():
        regler_destinataire(objet, courriel)
    for ordre, (question_fr, question_en, reponse_fr, reponse_en) in enumerate(QUESTIONS, start=1):
        enregistrer_question(
            question_fr=question_fr,
            question_en=question_en,
            reponse_fr=reponse_fr,
            reponse_en=reponse_en,
            ordre=ordre,
            question=Question.objects.filter(question_fr=question_fr).first(),
        )
