"""Places, nature du participant, un joueur par épreuve : tenus par la base, quel que soit le chemin d'écriture.

Chaque fonction verrouille la ligne de l'épreuve, puis compte dans une instruction distincte : en « READ COMMITTED »,
celle-ci voit les écritures validées pendant l'attente. « FOR NO KEY UPDATE » : « FOR UPDATE » s'interbloquerait avec
le « FOR KEY SHARE » que posent les clés étrangères.
"""

from django.db import migrations

# « COMPTEES » : inscrite, presente

INSCRIPTION = """
CREATE FUNCTION inscriptions_verifier_inscription() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    epreuve tournois_tournoijeu%ROWTYPE;
    devient_comptee boolean;
BEGIN
    SELECT * INTO epreuve FROM tournois_tournoijeu WHERE id = NEW.epreuve_id FOR NO KEY UPDATE;

    -- Ni l'un ni l'autre, ou les deux : laissé à la contrainte « inscriptions_joueur_ou_team »
    IF (epreuve.participants = 'joueurs' AND NEW.joueur_id IS NULL AND NEW.team_id IS NOT NULL)
            OR (epreuve.participants = 'teams' AND NEW.team_id IS NULL AND NEW.joueur_id IS NOT NULL) THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'inscriptions_nature',
            MESSAGE = 'inscriptions_nature';
    END IF;

    devient_comptee := NEW.etat IN ('inscrite', 'presente');
    IF devient_comptee AND TG_OP = 'UPDATE' THEN
        devient_comptee := OLD.etat NOT IN ('inscrite', 'presente') OR OLD.epreuve_id <> NEW.epreuve_id;
    END IF;
    IF NOT devient_comptee THEN
        RETURN NEW;
    END IF;

    IF epreuve.places IS NOT NULL AND (
            SELECT count(*) FROM inscriptions_inscription
            WHERE epreuve_id = NEW.epreuve_id AND id <> NEW.id AND etat IN ('inscrite', 'presente')
        ) >= epreuve.places THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'inscriptions_places',
            MESSAGE = 'inscriptions_places';
    END IF;

    IF EXISTS (
            SELECT 1 FROM inscriptions_aligne mien
            JOIN inscriptions_aligne autre ON autre.joueur_id = mien.joueur_id
            JOIN inscriptions_inscription i ON i.id = autre.inscription_id
            WHERE mien.inscription_id = NEW.id AND i.id <> NEW.id
                AND i.epreuve_id = NEW.epreuve_id AND i.etat IN ('inscrite', 'presente')
        ) THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'inscriptions_joueur_deja_aligne',
            MESSAGE = 'inscriptions_joueur_deja_aligne';
    END IF;

    RETURN NEW;
END
$$;

CREATE TRIGGER inscriptions_verifier_inscription BEFORE INSERT OR UPDATE ON inscriptions_inscription
    FOR EACH ROW EXECUTE FUNCTION inscriptions_verifier_inscription();
"""

ALIGNE = """
CREATE FUNCTION inscriptions_verifier_aligne() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    inscription inscriptions_inscription%ROWTYPE;
BEGIN
    PERFORM 1 FROM tournois_tournoijeu
        WHERE id = (SELECT epreuve_id FROM inscriptions_inscription WHERE id = NEW.inscription_id)
        FOR NO KEY UPDATE;
    -- Relue après le verrou : son état a pu changer pendant l'attente
    SELECT * INTO inscription FROM inscriptions_inscription WHERE id = NEW.inscription_id;

    IF inscription.team_id IS NULL THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'inscriptions_aligne_sans_team',
            MESSAGE = 'inscriptions_aligne_sans_team';
    END IF;

    IF inscription.etat IN ('inscrite', 'presente') AND EXISTS (
            SELECT 1 FROM inscriptions_aligne a
            JOIN inscriptions_inscription i ON i.id = a.inscription_id
            WHERE a.joueur_id = NEW.joueur_id AND i.id <> inscription.id
                AND i.epreuve_id = inscription.epreuve_id AND i.etat IN ('inscrite', 'presente')
        ) THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'inscriptions_joueur_deja_aligne',
            MESSAGE = 'inscriptions_joueur_deja_aligne';
    END IF;

    RETURN NEW;
END
$$;

CREATE TRIGGER inscriptions_verifier_aligne BEFORE INSERT OR UPDATE ON inscriptions_aligne
    FOR EACH ROW EXECUTE FUNCTION inscriptions_verifier_aligne();
"""

# La ligne de l'épreuve est déjà verrouillée par sa mise à jour
EPREUVE = """
CREATE FUNCTION inscriptions_verifier_epreuve() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.places IS DISTINCT FROM OLD.places AND NEW.places IS NOT NULL AND (
            SELECT count(*) FROM inscriptions_inscription
            WHERE epreuve_id = OLD.id AND etat IN ('inscrite', 'presente')
        ) > NEW.places THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'inscriptions_places',
            MESSAGE = 'inscriptions_places';
    END IF;

    IF (NEW.participants <> OLD.participants OR NEW.titulaires IS DISTINCT FROM OLD.titulaires
            OR NEW.remplacants < OLD.remplacants)
            AND EXISTS (SELECT 1 FROM inscriptions_inscription WHERE epreuve_id = OLD.id) THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'inscriptions_epreuve_occupee',
            MESSAGE = 'inscriptions_epreuve_occupee';
    END IF;

    RETURN NEW;
END
$$;

CREATE TRIGGER inscriptions_verifier_epreuve BEFORE UPDATE ON tournois_tournoijeu
    FOR EACH ROW EXECUTE FUNCTION inscriptions_verifier_epreuve();
"""


def retrait(nom: str, table: str) -> str:
    return f"DROP TRIGGER {nom} ON {table}; DROP FUNCTION {nom}();"


class Migration(migrations.Migration):
    dependencies = [("inscriptions", "0001_initial")]

    operations = [
        migrations.RunSQL(INSCRIPTION, retrait("inscriptions_verifier_inscription", "inscriptions_inscription")),
        migrations.RunSQL(ALIGNE, retrait("inscriptions_verifier_aligne", "inscriptions_aligne")),
        migrations.RunSQL(EPREUVE, retrait("inscriptions_verifier_epreuve", "tournois_tournoijeu")),
    ]
