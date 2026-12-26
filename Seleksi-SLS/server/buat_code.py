# Membuat Code.gs siap tempel. Code.gs berisi rahasia: JANGAN di-commit.
# Pakai: python3 buat_code.py <Code.gs Forum Surau yang asli> <ID Sheet Forum Surau> [keluaran]
import re, sys, secrets, pathlib
lama = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
salt = re.search(r"const SALT = '([0-9a-f]{20,})'", lama).group(1)
isi = (pathlib.Path(__file__).parent / 'Code.tpl.gs').read_text(encoding='utf-8')
out = pathlib.Path(sys.argv[3] if len(sys.argv) > 3 else 'Code.gs')
for a, b in (('__SALT__', salt), ('__RAHASIA__', secrets.token_hex(32)), ('__ID_SHEET_LAMA__', sys.argv[2])):
    isi = isi.replace("'%s'" % a, "'%s'" % b)
out.write_text(isi, encoding='utf-8')
print('tertulis', out)
