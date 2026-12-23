"""La permanence est tenue par la base : aucun code, service ou console ne peut la contourner.

Pas de déclencheur sur TRUNCATE : Django vide ainsi la base de test après les tests transactionnels.
"""

from django.db import migrations

POSER = """
CREATE FUNCTION liens_lien_permanent() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'lien court permanent : ni modification ni suppression' USING ERRCODE = 'restrict_violation';
END $$;
CREATE TRIGGER liens_lien_permanent BEFORE UPDATE OR DELETE ON liens_lien
  FOR EACH ROW EXECUTE FUNCTION liens_lien_permanent();
"""

RETIRER = """
DROP TRIGGER liens_lien_permanent ON liens_lien;
DROP FUNCTION liens_lien_permanent();
"""


class Migration(migrations.Migration):
    dependencies = [("liens", "0001_initial")]

    operations = [migrations.RunSQL(POSER, reverse_sql=RETIRER)]
