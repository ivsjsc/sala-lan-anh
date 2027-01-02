#!/bin/sh
# Temporary local self-signed test CA; never disables TLS validation.
set -eu
D="$(mktemp -d)"
trap 'rm -rf "$D"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$D/ca.key" -out "$D/ca.crt" -days 1 -subj '/CN=Isolated mock test CA' -addext 'basicConstraints=critical,CA:TRUE' >/dev/null 2>&1
openssl req -new -newkey rsa:2048 -nodes -keyout "$D/server.key" -out "$D/server.csr" -subj '/CN=127.0.0.1' >/dev/null 2>&1
printf 'subjectAltName=IP:127.0.0.1\nextendedKeyUsage=serverAuth\nbasicConstraints=CA:FALSE\n' > "$D/ext.cnf"
openssl x509 -req -in "$D/server.csr" -CA "$D/ca.crt" -CAkey "$D/ca.key" -CAcreateserial -out "$D/server.crt" -days 1 -extfile "$D/ext.cnf" >/dev/null 2>&1
NODE_EXTRA_CA_CERTS="$D/ca.crt" QA_TLS_CERT="$D/server.crt" QA_TLS_KEY="$D/server.key" node --test "$(dirname "$0")/tls.test.mjs"
