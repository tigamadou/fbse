# Commandes du projet. Sur la machine : docker, make, git et gh seulement (GNU Make 3.81 accepté).
.DEFAULT_GOAL := help
SHELL := /bin/bash

# .agent.env n'existe que dans le worktree d'un lot : il choisit la pile de ce lot.
-include .agent.env
ifdef AGENT_LOT
COMPOSE := docker compose -p fbse-ag-$(AGENT_LOT) -f compose.apps.yml -f compose.agent.yml
else
COMPOSE := docker compose -p fbse -f compose.infra.yml -f compose.apps.yml
endif

# Lancés par « make up ». L'infrastructure n'y est pas : la recréer couperait les agents en cours.
SERVICES_APPS := api worker web proxy

.PHONY: help build infra up down logs ps demo generate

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

generate: ## Régénère le contrat d'API : api/openapi.yaml puis web/src/api/schema.d.ts
	@$(COMPOSE) run --rm --no-deps -T api python manage.py spectacular --validate --fail-on-warn --file openapi.yaml
	@$(COMPOSE) run --rm --no-deps -T -v "$(CURDIR)/api/openapi.yaml:/contrat/openapi.yaml:ro" web \
	  npx openapi-typescript /contrat/openapi.yaml --output src/api/schema.d.ts
