"""Textes de démonstration, ceux de l'écran 24a. Relançable : un document déjà là est laissé tel quel."""

from collections import Counter
from datetime import date

from apps.noyau.stockage import preparer_bucket
from apps.textes import demo_fichiers
from apps.textes.models import Document
from apps.textes.services import DonneesDocument, enregistrer_document, publier

# famille, titre français, titre anglais, version, date d'adoption : dans l'ordre d'affichage
DOCUMENTS = [
    ("statuts", "Statuts de la FBSE", "FBSE statutes", "2.0", date(2025, 3, 14)),
    (
        "statuts",
        "Récépissé de déclaration et agrément ministériel",
        "Registration receipt and ministerial approval",
        "1.0",
        date(2024, 5, 2),
    ),
    ("reglement-interieur", "Règlement intérieur", "Rules of procedure", "1.2", date(2026, 9, 28)),
    ("reglement-sportif", "Règlement sportif 2027", "2027 competition rules", "3.0", date(2026, 9, 28)),
    ("reglement-sportif", "Annexe 1 — Tekken 8", "Appendix 1 — Tekken 8", "3.0", date(2026, 9, 28)),
    ("reglement-sportif", "Annexe 2 — EA FC 27", "Appendix 2 — EA FC 27", "3.0", date(2026, 9, 28)),
    (
        "reglement-sportif",
        "Annexe 3 — Méthode de classement national",
        "Appendix 3 — National ranking method",
        "2.1",
        date(2026, 9, 28),
    ),
    ("reglement-disciplinaire", "Règlement disciplinaire", "Disciplinary rules", "1.1", date(2025, 3, 14)),
    ("politiques", "Politique de confidentialité", "Privacy policy", "1.3", date(2026, 6, 1)),
    ("politiques", "Politique de protection des mineurs", "Child protection policy", "1.1", date(2026, 6, 1)),
    ("politiques", "Charte de modération", "Moderation charter", "1.0", date(2026, 6, 1)),
    (
        "assemblees",
        "Compte-rendu AG ordinaire — sept. 2026",
        "Ordinary general assembly minutes — Sept. 2026",
        "",
        date(2026, 9, 28),
    ),
    # Sans traduction : montre la mention « Available in French only »
    ("assemblees", "Compte-rendu AG élective — mars 2025", "", "", date(2025, 3, 14)),
    ("assemblees", "Rapport financier 2025", "2025 financial report", "", date(2026, 9, 28)),
]
CLASSEURS = {"Rapport financier 2025"}


def charger() -> None:
    preparer_bucket()
    rangs: Counter[str] = Counter()
    for famille, titre_fr, titre_en, version, adopte_le in DOCUMENTS:
        rangs[famille] += 1
        if Document.objects.filter(famille=famille, titre_fr=titre_fr).exists():
            continue
        fabriquer = demo_fichiers.xlsx_demo if titre_fr in CLASSEURS else demo_fichiers.pdf_demo
        donnees = DonneesDocument(
            famille=famille,
            titre_fr=titre_fr,
            titre_en=titre_en,
            version=version,
            adopte_le=adopte_le,
            ordre=rangs[famille],
        )
        publier(enregistrer_document(donnees, fabriquer(titre_fr)))
