# Membuat Code.gs siap tempel. Hasilnya berisi rahasia dan soal assessment: JANGAN di-commit.
# Pakai: python3 buat_code.py <Code.gs Forum Surau asli> <ID Sheet Forum Surau> <keluaran> <formulir.json | Code_Seleksi.gs lama> [folder data pribadi]
import json, re, sys, secrets, pathlib
lama = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
salt = re.search(r"const SALT = '([0-9a-f]{20,})'", lama).group(1)
isi = (pathlib.Path(__file__).parent / 'Code.tpl.gs').read_text(encoding='utf-8')
out = pathlib.Path(sys.argv[3])
penanda = r'/\*FORMULIR\*/([\s\S]*?)/\*AKHIR\*/'
sumber = pathlib.Path(sys.argv[4]).read_text(encoding='utf-8')
formulir = json.loads(re.search(penanda, sumber).group(1) if sys.argv[4].endswith('.gs') else sumber)
# rahasia lama dipakai lagi supaya sesi masuk dan samaran chat anonim tidak berubah
ada_lama = re.search(r"const RAHASIA = '([0-9a-f]{64})'", out.read_text(encoding='utf-8')) if out.exists() else None
rahasia = ada_lama.group(1) if ada_lama else secrets.token_hex(32)
print('rahasia lama dipakai' if ada_lama else 'rahasia baru')
for a, b in (('__SALT__', salt), ('__RAHASIA__', rahasia), ('__ID_SHEET_LAMA__', sys.argv[2])):
    isi = isi.replace("'%s'" % a, "'%s'" % b)
# daftar pewawancara, jenis kelamin dan kampus peserta, dan pertanyaan notulensi: dari berkas di folder yang sama dengan formulir, atau dari Code_Seleksi.gs lama
for tanda, akhir, berkas, kosong in (('PW', 'AKHIR_PW', 'pewawancara.json', []), ('JK', 'AKHIR_JK', 'jk.json', {}), ('NOT', 'AKHIR_NOT', 'notulensi.json', {'bagian': []}), ('PT', 'AKHIR_PT', 'kampus.json', {}), ('CP', 'AKHIR_CP', 'cp.json', {}), ('KUNCI', 'AKHIR_KUNCI', 'kunci.json', {}), ('FS', 'AKHIR_FS', 'syarat_fs.json', {})):
    pola = r'/\*%s\*/([\s\S]*?)/\*%s\*/' % (tanda, akhir)
    data = kosong
    if sys.argv[4].endswith('.gs'):
        ada = re.search(pola, sumber)
        if ada: data = json.loads(ada.group(1))
        # blok yang belum ada di .gs lama (mis. kunci jawaban) diambil dari folder data pribadi: argumen ke-5
        if not data and len(sys.argv) > 5 and (pathlib.Path(sys.argv[5]) / berkas).exists(): data = json.loads((pathlib.Path(sys.argv[5]) / berkas).read_text(encoding='utf-8'))
    else:
        f = pathlib.Path(sys.argv[4]).parent / berkas
        if f.exists(): data = json.loads(f.read_text(encoding='utf-8'))
    ganti = '/*%s*/%s/*%s*/' % (tanda, json.dumps(data, ensure_ascii=False, separators=(',', ':')), akhir)
    isi = re.sub(pola, lambda m: ganti, isi, count=1)
    print(berkas, len(data))
blok = '/*FORMULIR*/' + json.dumps(formulir, ensure_ascii=False, separators=(',', ':')) + '/*AKHIR*/'
isi = re.sub(penanda, lambda m: blok, isi, count=1)
out.write_text(isi, encoding='utf-8')
print('tertulis', out, len(formulir), 'formulir')
