from django.db import migrations, models

# Les services refusent déjà ; la base refuse aussi un « update() » ou un « delete() » direct
IMMUABLE = [
    """
    CREATE FUNCTION legal_version_publiee_intouchable() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
        RAISE EXCEPTION 'Une version publiée ne se modifie ni ne se supprime' USING ERRCODE = 'restrict_violation';
    END
    $$;
    """,
    """
    CREATE TRIGGER legal_version_immuable BEFORE UPDATE OR DELETE ON legal_version
        FOR EACH ROW WHEN (OLD.publiee) EXECUTE FUNCTION legal_version_publiee_intouchable();
    """,
]
MODIFIABLE = [
    "DROP TRIGGER legal_version_immuable ON legal_version;",
    "DROP FUNCTION legal_version_publiee_intouchable();",
]


class Migration(migrations.Migration):
    initial = True

    dependencies: list[tuple[str, str]] = []

    operations = [
        migrations.CreateModel(
            name="Version",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                (
                    "document",
                    models.CharField(
                        choices=[
                            ("mentions-legales", "Mentions légales"),
                            ("cgu", "Conditions générales d'utilisation"),
                            ("confidentialite", "Politique de confidentialité"),
                            ("protection-des-mineurs", "Protection des mineurs"),
                        ],
                        max_length=23,
                        verbose_name="document",
                    ),
                ),
                ("majeur", models.PositiveSmallIntegerField(verbose_name="numéro majeur")),
                ("mineur", models.PositiveSmallIntegerField(verbose_name="numéro mineur")),
                ("mis_a_jour_le", models.DateField(verbose_name="date de mise à jour")),
                ("introduction_fr", models.TextField(verbose_name="introduction (français)")),
                ("introduction_en", models.TextField(blank=True, verbose_name="introduction (anglais)")),
                ("articles_fr", models.JSONField(default=list, verbose_name="articles (français)")),
                ("articles_en", models.JSONField(blank=True, default=list, verbose_name="articles (anglais)")),
                ("provisoire", models.BooleanField(default=True, verbose_name="provisoire")),
                ("publiee", models.BooleanField(default=False, verbose_name="publiée")),
            ],
            options={
                "verbose_name": "version d'un document légal",
                "verbose_name_plural": "versions des documents légaux",
                "constraints": [
                    models.UniqueConstraint(
                        fields=("document", "majeur", "mineur"), name="legal_version_numero_unique"
                    )
                ],
            },
        ),
        migrations.RunSQL(IMMUABLE, reverse_sql=MODIFIABLE),
    ]
