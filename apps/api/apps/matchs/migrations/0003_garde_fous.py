"""Un tournoi terminé n'a aucun match à jouer, quel que soit le chemin d'écriture (spec 4b, § 16).

Un match qui revient à jouer lit le statut « FOR SHARE » : il attend la fin du tournoi en cours d'écriture, et la fin,
qui réserve la ligne avant de compter, l'attend.
"""

from django.db import migrations

MATCH = """
CREATE FUNCTION matchs_verifier_match() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
    statut_du_tournoi text;
BEGIN
    IF NEW.tournoi_id IS DISTINCT FROM (
            SELECT e.tournoi_id FROM matchs_phase p JOIN tournois_tournoijeu e ON e.id = p.epreuve_id
            WHERE p.id = NEW.phase_id
        ) THEN
        RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'matchs_tournoi_incoherent',
            MESSAGE = 'matchs_tournoi_incoherent';
    END IF;

    IF NEW.etat IN ('a-venir', 'en-direct') THEN
        SELECT statut INTO statut_du_tournoi FROM tournois_tournoi WHERE id = NEW.tournoi_id FOR SHARE;
        IF statut_du_tournoi = 'termine' THEN
            RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'matchs_tournoi_termine',
                MESSAGE = 'matchs_tournoi_termine';
        END IF;
    END IF;

    RETURN NEW;
END
$$;

CREATE TRIGGER matchs_verifier_match BEFORE INSERT OR UPDATE ON matchs_match
    FOR EACH ROW EXECUTE FUNCTION matchs_verifier_match();
"""

FIN = """
CREATE FUNCTION matchs_verifier_fin() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.statut = 'termine' AND (TG_OP = 'INSERT' OR OLD.statut IS DISTINCT FROM 'termine') THEN
        IF EXISTS (SELECT 1 FROM matchs_match WHERE tournoi_id = NEW.id AND etat IN ('a-venir', 'en-direct'))
                OR EXISTS (
                    SELECT 1 FROM matchs_phase p JOIN tournois_tournoijeu e ON e.id = p.epreuve_id
                    WHERE e.tournoi_id = NEW.id AND p.etat <> 'finie'
                ) THEN
            RAISE EXCEPTION USING ERRCODE = 'check_violation', CONSTRAINT = 'tournois_matchs_restants',
                MESSAGE = 'tournois_matchs_restants';
        END IF;
    END IF;

    RETURN NEW;
END
$$;

CREATE TRIGGER matchs_verifier_fin BEFORE INSERT OR UPDATE ON tournois_tournoi
    FOR EACH ROW EXECUTE FUNCTION matchs_verifier_fin();
"""


def retrait(nom: str, table: str) -> str:
    return f"DROP TRIGGER {nom} ON {table}; DROP FUNCTION {nom}();"


class Migration(migrations.Migration):
    dependencies = [("matchs", "0002_liens_bracket")]

    operations = [
        migrations.RunSQL(MATCH, retrait("matchs_verifier_match", "matchs_match")),
        migrations.RunSQL(FIN, retrait("matchs_verifier_fin", "tournois_tournoi")),
    ]
