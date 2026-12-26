# Membuat Code.gs siap tempel. Hasilnya berisi rahasia dan soal assessment: JANGAN di-commit.
# Pakai: python3 buat_code.py <Code.gs Forum Surau asli> <ID Sheet Forum Surau> <keluaran> <formulir.json | Code_Seleksi.gs lama>
import json, re, sys, secrets, pathlib
lama = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
salt = re.search(r"const SALT = '([0-9a-f]{20,})'", lama).group(1)
isi = (pathlib.Path(__file__).parent / 'Code.tpl.gs').read_text(encoding='utf-8')
out = pathlib.Path(sys.argv[3])
penanda = r'/\*FORMULIR\*/([\s\S]*?)/\*AKHIR\*/'
sumber = pathlib.Path(sys.argv[4]).read_text(encoding='utf-8')
formulir = json.loads(re.search(penanda, sumber).group(1) if sys.argv[4].endswith('.gs') else sumber)
for a, b in (('__SALT__', salt), ('__RAHASIA__', secrets.token_hex(32)), ('__ID_SHEET_LAMA__', sys.argv[2])):
    isi = isi.replace("'%s'" % a, "'%s'" % b)
blok = '/*FORMULIR*/' + json.dumps(formulir, ensure_ascii=False, separators=(',', ':')) + '/*AKHIR*/'
isi = re.sub(penanda, lambda m: blok, isi, count=1)
out.write_text(isi, encoding='utf-8')
print('tertulis', out, len(formulir), 'formulir')
