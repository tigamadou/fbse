# Outils des scripts du dépôt : couverture du code modifié, tests bats, shellcheck.
FROM python:3.14-slim-trixie
RUN apt-get update && apt-get install -y --no-install-recommends bats git make shellcheck && rm -rf /var/lib/apt/lists/* \
  && pip install --no-cache-dir --root-user-action=ignore diff-cover==12.0.0 \
  && git config --system --add safe.directory '*'
