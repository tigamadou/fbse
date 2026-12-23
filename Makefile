# Commandes du projet. Sur la machine : docker, make, git et gh seulement (GNU Make 3.81 accepté).
.DEFAULT_GOAL := help
SHELL := /bin/bash

# .agent.env n'existe que dans le worktree d'un lot : il choisit la pile de ce lot.
-include .agent.env
# COMPOSE est évaluée à l'usage (« = ») : dans un worktree sans environnement, elle arrête la commande, sinon celle-ci
# agirait sur la pile principale.
ifdef AGENT_LOT
COMPOSE = docker compose -p fbse-ag-$(AGENT_LOT) -f compose.apps.yml -f compose.agent.yml
else ifneq ($(shell git rev-parse --path-format=absolute --git-dir),$(shell git rev-parse --path-format=absolute --git-common-dir))
COMPOSE = $(error Ce worktree n'a pas d'environnement : lancer d'abord « make env-worktree »)
else
COMPOSE = docker compose -p fbse -f compose.infra.yml -f compose.apps.yml
endif

# Lancés par « make up ». L'infrastructure n'y est pas : la recréer couperait les agents en cours.
# Un lot de profil « web » travaille sans API : mêmes services que DEVTEAM_SERVICES_web dans devteam.agent.conf.
ifeq ($(AGENT_PROFIL),web)
SERVICES_APPS := web proxy
else
SERVICES_APPS := api worker web proxy
endif

.PHONY: help build infra up down logs ps demo env-worktree

help: ## Liste des commandes
	@grep -hE '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | sort | awk 'BEGIN { FS = ":.*## " } { printf "  %-20s %s\n", $$1, $$2 }'

build: ## Reconstruit les images (après un changement de dépendances)
	@$(COMPOSE) build

infra: ## Lance PostgreSQL, Redis, S3 et Mailpit (sans effet dans un lot : l'infrastructure est partagée)
ifndef AGENT_LOT
	@$(COMPOSE) up -d --wait --quiet-pull postgres redis s3 mailpit
endif

up: infra ## Lance toute la pile et attend qu'elle soit saine
	@$(COMPOSE) up -d --wait --build -V $(SERVICES_APPS)

down: ## Arrête la pile (les données sont conservées)
	@$(COMPOSE) down --remove-orphans

logs: ## Journaux : make logs [S=api]
	@$(COMPOSE) logs -f --tail 100 $(S)

ps: ## État des conteneurs
	@$(COMPOSE) ps

demo: infra ## Charge les données de démonstration
	@$(COMPOSE) run --rm api sh -c "python manage.py migrate --noinput && python manage.py donnees_demo"

env-worktree: ## Donne ses propres base, bucket et port à un worktree ../fbse-wt-<nom> créé à la main
	@scripts/env-worktree.sh

include make/standard.mk
-include make/devteam.mk
-include make/devteam-agent.mk
