from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tournois", "0004_reprendre_les_lieux")]

    operations = [
        migrations.AddConstraint(
            model_name="tournoi",
            constraint=models.CheckConstraint(
                condition=models.Q(
                    models.Q(
                        ("departement", ""),
                        ("en_ligne", True),
                        ("lieu_accueil__isnull", True),
                        ("lieu_en", ""),
                        ("lieu_fr", ""),
                    ),
                    models.Q(
                        ("departement", ""),
                        ("en_ligne", False),
                        ("lieu_accueil__isnull", False),
                        ("lieu_en", ""),
                        ("lieu_fr", ""),
                    ),
                    models.Q(("en_ligne", False), ("lieu_accueil__isnull", True), models.Q(("lieu_fr", ""), _negated=True)),
                    _connector="OR",
                ),
                name="tournois_lieu_coherent",
            ),
        ),
    ]
