#!/bin/sh
# Menyalin web/ ke repo sls2027 (https://sls2027.web.id). Pakai: sh sinkron.sh /jalur/ke/sls2027
set -e
T="$1"; [ -f "$T/CNAME" ] || { echo "Folder tujuan harus repo sls2027"; exit 1; }
cd "$T"; T="$(pwd)"; cd - >/dev/null
# nomor versi di index.html (?v= dan data-versi) dan di app.js harus sama
W="$(dirname "$0")/web"; V=$(sed -n "s/^const VERSI = '\([0-9]*\)';/\1/p" "$W/app.js")
[ -n "$V" ] && grep -q "data-versi=\"$V\"" "$W/index.html" && grep -q "app.js?v=$V\"" "$W/index.html" && grep -q "app.js?v=$V\"" "$W/demo/index.html" || { echo "Nomor versi belum sama: samakan VERSI, data-versi, ?v=, lalu node demo/buat.js"; exit 1; }
find "$T" -mindepth 1 -maxdepth 1 ! -name .git ! -name CNAME ! -name README.md ! -name .nojekyll -exec rm -rf {} +
cp -r "$(dirname "$0")/web/." "$T/"
