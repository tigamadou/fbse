# Cibles du contrat devteam. Elles s'utilisent de la même façon dans le dépôt principal et dans le worktree d'un lot.
.PHONY: test-cible coverage-diff lint lint-api lint-web lint-scripts format typecheck typecheck-api typecheck-web \
        generate check-generated migrations-check e2e-fixtures e2e scripts-test outils

API = $(COMPOSE) run --rm -T --no-deps api
WEB = $(COMPOSE) run --rm -T --no-deps web
OUTILS := docker run --rm -v "$(CURDIR):/depot:ro" -w /depot fbse-outils
# e2e/ n'a pas ses propres outils de mise en forme : ceux de apps/web/ s'en chargent
WEB_ET_E2E = $(COMPOSE) run --rm -T --no-deps -v "$(CURDIR)/e2e:/e2e" web
PRETTIER := npx prettier --config /app/.prettierrc.json --ignore-path /app/.prettierignore --log-level warn
GENERES := apps/api/openapi.yaml apps/web/src/api/schema.d.ts

outils:
	@docker build -q -t fbse-outils -f docker/outils.Dockerfile docker >/dev/null

test-cible: infra ## Tests ciblés : make test-cible T="apps/api/apps/x apps/web/src/y" (« . » pour tout)
	@COMPOSE="$(COMPOSE)" scripts/test-cible.sh "$(T)"

coverage-diff: infra ## 100 % des lignes modifiées couvertes : make coverage-diff BASE=develop
	@COMPOSE="$(COMPOSE)" scripts/coverage-diff.sh "$(BASE)"

lint: lint-api lint-web lint-scripts ## Règles et mise en forme du code

lint-api:
	@$(API) sh -c "ruff check . && ruff format --check ."

lint-web:
	@$(WEB_ET_E2E) sh -c 'npx eslint --max-warnings 0 . && npx stylelint "src/**/*.scss" \
	  && $(PRETTIER) --check . /e2e/tests /e2e/outils "/e2e/*.ts"'

lint-scripts: outils
	@$(OUTILS) sh -c 'shellcheck --severity=warning scripts/*.sh scripts/devteam-adaptateurs/*.sh'
	@scripts/verifier-kit.sh

format: ## Corrige la mise en forme et ce qui peut l'être
	@$(API) sh -c "ruff check --fix . ; ruff format ."
	@$(WEB_ET_E2E) sh -c '$(PRETTIER) --write . /e2e/tests /e2e/outils "/e2e/*.ts" ; \
	  npx eslint --fix . ; npx stylelint --fix "src/**/*.scss"'

typecheck: typecheck-api typecheck-web ## Types : mypy et TypeScript

typecheck-api:
	@$(API) mypy .

typecheck-web:
	@$(WEB) sh -c "npx next typegen >/dev/null && npx tsc --noEmit"

generate: ## Régénère le contrat d'API : apps/api/openapi.yaml puis apps/web/src/api/schema.d.ts
	@$(API) python manage.py spectacular --validate --fail-on-warn --file openapi.yaml
	@$(COMPOSE) run --rm -T --no-deps -v "$(CURDIR)/apps/api/openapi.yaml:/contrat/openapi.yaml:ro" web \
	  npx openapi-typescript /contrat/openapi.yaml --output src/api/schema.d.ts

check-generated: generate ## Échoue si les fichiers générés ne sont pas à jour dans git
	@git diff --exit-code -- $(GENERES) || { echo "Fichiers générés périmés : lancer « make generate » et les commiter" >&2; exit 1; }

# Chaque app est nommée : sans cela, Django ignore une app qui n'a pas encore de dossier migrations/
APPS = $(patsubst apps/api/apps/%/apps.py,%,$(wildcard apps/api/apps/*/apps.py))

migrations-check: infra ## Échoue s'il manque une migration
	@$(API) python manage.py makemigrations --check --dry-run $(APPS)

e2e-fixtures: demo ## Données des tests de bout en bout (celles de démonstration)

e2e: ## Tests de bout en bout sur la pile en cours : make e2e [ARGS="--project=375"]
	@$(COMPOSE) run --rm -T --no-deps e2e sh -c "npx tsc --noEmit && npx playwright test $(ARGS)"

scripts-test: outils ## Tests des scripts du dépôt
	@$(OUTILS) bats scripts/tests
