from rest_framework import serializers


class LienCourtSerializer(serializers.Serializer[dict[str, str]]):
    prefixe = serializers.CharField()
    code = serializers.CharField()
    adresse_courte = serializers.CharField(help_text="Adresse complète, http(s):// compris")
    page = serializers.CharField(help_text="Chemin interne, sans langue")
    titre = serializers.CharField()
    surtitre = serializers.CharField()
    langue = serializers.ChoiceField(choices=["fr", "en"], help_text="Langue réellement servie")


class ErreurLienSerializer(serializers.Serializer[dict[str, str]]):
    detail = serializers.CharField()
