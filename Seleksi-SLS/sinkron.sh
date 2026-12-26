#!/bin/sh
# Menyalin web/ ke repo sls2027 (https://sls2027.web.id). Pakai: sh sinkron.sh /jalur/ke/sls2027
set -e
T="$1"; [ -f "$T/CNAME" ] || { echo "Folder tujuan harus repo sls2027"; exit 1; }
cd "$T"; T="$(pwd)"; cd - >/dev/null
find "$T" -mindepth 1 -maxdepth 1 ! -name .git ! -name CNAME ! -name README.md ! -name .nojekyll -exec rm -rf {} +
cp -r "$(dirname "$0")/web/." "$T/"
