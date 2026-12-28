from rest_framework import serializers


class LienCourtSerializer(serializers.Serializer[dict[str, str]]):
    prefixe = serializers.CharField()
    code = serializers.CharField()
    adresse_courte = serializers.CharField(help_text="Adresse complète, http(s):// compris")
    page = serializers.CharField(help_text="Chemin interne, sans langue")
    titre = serializers.CharField()
    surtitre = serializers.CharField()
    langue = serializers.ChoiceField(choices=["fr", "en"], help_text="Langue réellement servie")


class ServiceExterneSerializer(serializers.Serializer[dict[str, str]]):
    cle = serializers.CharField(help_text="Code de deux lettres du service")
    nom = serializers.CharField()


class LienServiceSerializer(LienCourtSerializer):
    service = ServiceExterneSerializer()


class ErreurLienSerializer(serializers.Serializer[dict[str, str]]):
    detail = serializers.CharField()
