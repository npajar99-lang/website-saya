#!/usr/bin/env bash
# Mengambil musik/ dan bc/ (lagu berhak cipta + gambar bacaan materi) dari situs
# yang SEDANG LIVE sekarang, lalu menaruhnya di web/ supaya ikut deploy baru.
#
# Kenapa begini, bukan disimpan di Git:
# - musik/*.mp3 adalah lagu komersial berhak cipta (bukan milik panitia),
#   sengaja TIDAK disimpan di repo ini.
# - bc/*.webp adalah gambar materi bacaan panitia.
# Skrip ini jalan tiap build, menyalin ulang berkas yang SAMA dari deploy yang
# masih aktif saat ini, supaya situs baru tetap lengkap tanpa pernah menaruh
# berkas-berkas itu di Git/GitHub.
#
# PENTING: kalau nanti alamat Netlify berubah (bukan cuma versi baru di
# alamat yang sama), ganti SOURCE_SITE di bawah ini dulu sebelum push.
set -euo pipefail

SOURCE_SITE="https://forumsurau-sls243.netlify.app"

echo "Mengambil musik/ dari $SOURCE_SITE ..."
mkdir -p web/musik
TRACKS="tp1 rl1 rl2 rl3 tl1 tl2 tl3 tl4 tl5 tl6 tl7 tl8 tl9 mz1 mz2 mz3 mz4 mz5 mz6 mz7 mz8 fz1 fz2 fz3 fz4 fz5 fz6 fz7 fz8 fz9 fz10 fz11 fz12 fz13 fz14 fz15 fz16 fz17"
for f in $TRACKS; do
  curl -fsSL "$SOURCE_SITE/musik/$f.mp3" -o "web/musik/$f.mp3"
done
echo "musik/ selesai ($(ls web/musik | wc -l) berkas)."

echo "Mengambil bc/ (gambar bacaan) dari $SOURCE_SITE ..."
python3 - "$SOURCE_SITE" <<'PYEOF'
import json, os, sys, urllib.request

source = sys.argv[1]
d = json.load(open("bacaan.json"))
tok = d["tok"]
total = 0
for it in d["items"]:
    outdir = f"web/bc/{tok}/{it['id']}"
    os.makedirs(outdir, exist_ok=True)
    for n in range(1, it["n"] + 1):
        name = f"{n:02d}.webp"
        url = f"{source}/bc/{tok}/{it['id']}/{name}"
        urllib.request.urlretrieve(url, f"{outdir}/{name}")
        total += 1
print(f"bc/ selesai ({total} gambar).")
PYEOF

echo "Menyalin config.js ..."
cp config.js web/config.js

echo "Semua aset statis siap di web/."
