import django.db.models.deletion
import django.db.models.lookups
from django.db import migrations, models

# Un jeu ouvert a une page, un lien court et un QR imprimé : son adresse ne change plus et il ne se supprime pas
FIGER = [
    """
    CREATE FUNCTION jeux_jeu_ouvert() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF TG_OP = 'UPDATE' THEN
        IF NEW.slug = OLD.slug AND NEW.ouvert_le IS NOT DISTINCT FROM OLD.ouvert_le THEN
          RETURN NEW;
        END IF;
      END IF;
      RAISE EXCEPTION 'jeu ouvert : adresse figée, aucune suppression' USING ERRCODE = 'restrict_violation';
    END $$
    """,
    """
    CREATE TRIGGER jeux_jeu_ouvert BEFORE UPDATE OR DELETE ON jeux_jeu
      FOR EACH ROW WHEN (OLD.ouvert_le IS NOT NULL) EXECUTE FUNCTION jeux_jeu_ouvert()
    """,
]
LIBERER = ["DROP TRIGGER jeux_jeu_ouvert ON jeux_jeu", "DROP FUNCTION jeux_jeu_ouvert()"]


def _image(verbose_name: str) -> models.ForeignKey:
    return models.ForeignKey(
        blank=True,
        null=True,
        on_delete=django.db.models.deletion.PROTECT,
        related_name="+",
        to="images.image",
        verbose_name=verbose_name,
    )


def _texte(verbose_name: str, longueur: int) -> models.CharField:
    return models.CharField(blank=True, default="", max_length=longueur, verbose_name=verbose_name)


class Migration(migrations.Migration):

    dependencies = [("jeux", "0001_initial"), ("images", "0001_initial"), ("textes", "0001_initial")]

    operations = [
        migrations.AddField("jeu", "nom_complet", _texte("nom complet", 80), preserve_default=False),
        migrations.AddField("jeu", "editeur", _texte("éditeur", 60), preserve_default=False),
        migrations.AddField("jeu", "genre_fr", _texte("genre (français)", 40), preserve_default=False),
        migrations.AddField("jeu", "genre_en", _texte("genre (anglais)", 40), preserve_default=False),
        migrations.AddField("jeu", "format", _texte("format", 20), preserve_default=False),
        migrations.AddField(
            "jeu", "plateformes", models.JSONField(blank=True, default=list, verbose_name="plateformes")
        ),
        migrations.AddField(
            "jeu", "pegi", models.PositiveSmallIntegerField(blank=True, null=True, verbose_name="âge PEGI")
        ),
        migrations.AddField(
            "jeu", "presentation_fr", _texte("présentation (français)", 600), preserve_default=False
        ),
        migrations.AddField(
            "jeu", "presentation_en", _texte("présentation (anglais)", 600), preserve_default=False
        ),
        migrations.AddField("jeu", "logo", _image("logo")),
        migrations.AddField("jeu", "banniere", _image("bannière")),
        migrations.AddField(
            "jeu",
            "reglement",
            models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.PROTECT,
                related_name="+",
                to="textes.document",
                verbose_name="règlement",
            ),
        ),
        migrations.AddField(
            "jeu", "ouvert_le", models.DateTimeField(blank=True, null=True, verbose_name="ouvert le")
        ),
        migrations.AddConstraint(
            "jeu",
            models.CheckConstraint(
                condition=models.Q(("pegi__isnull", True), ("pegi__in", (3, 7, 12, 16, 18)), _connector="OR"),
                name="jeux_pegi_connu",
            ),
        ),
        migrations.AddConstraint(
            "jeu",
            models.CheckConstraint(
                condition=django.db.models.lookups.Exact(
                    models.Func("plateformes", function="jsonb_typeof", output_field=models.CharField()), "array"
                ),
                name="jeux_plateformes_liste",
            ),
        ),
        migrations.RunSQL(FIGER, LIBERER),
    ]
