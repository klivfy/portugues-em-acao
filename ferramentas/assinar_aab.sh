#!/bin/sh
# Assina o AAB com a chave de upload da Play Store (apelido "upload").
# Variáveis: CHAVE (o arquivo .jks em base64) e SENHA. Sem CHAVE, não faz nada.
set -eu
if [ -z "${CHAVE:-}" ]; then
  echo "Sem chave de assinatura: o AAB segue sem assinar."
  exit 0
fi
jks=$(mktemp)
trap 'rm -f "$jks"' EXIT
printf '%s' "$CHAVE" | base64 -d > "$jks"
jarsigner -keystore "$jks" -storepass:env SENHA "$1" upload
jarsigner -verify "$1"
