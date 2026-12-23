from typing import ClassVar

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.db.models.functions import Lower


class UtilisateurManager(BaseUserManager["Utilisateur"]):
    def create_user(self, email: str, password: str | None = None, *, is_superuser: bool = False) -> Utilisateur:
        if not email:
            raise ValueError("Un email est obligatoire")
        utilisateur = self.model(email=self.normalize_email(email), is_superuser=is_superuser)
        utilisateur.set_password(password)
        utilisateur.save(using=self._db)
        return utilisateur

    def create_superuser(self, email: str, password: str | None = None) -> Utilisateur:
        return self.create_user(email, password, is_superuser=True)

    def get_by_natural_key(self, username: str | None) -> Utilisateur:
        return self.get(email__iexact=username)


class Utilisateur(AbstractBaseUser, PermissionsMixin):
    """Compte identifié par son email. Le pseudo et le reste du profil appartiennent au joueur (plan 3)."""

    email = models.EmailField("email", unique=True)
    is_active = models.BooleanField("actif", default=True)
    cree_le = models.DateTimeField("créé le", auto_now_add=True)

    objects: ClassVar[UtilisateurManager] = UtilisateurManager()

    USERNAME_FIELD = "email"

    class Meta:
        verbose_name = "utilisateur"
        constraints = [models.UniqueConstraint(Lower("email"), name="utilisateur_email_unique_sans_casse")]

    def __str__(self) -> str:
        return self.email
