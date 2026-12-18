import json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.protection import SheetProtection
ROOT='/home/claude/nilai'
D=json.load(open(ROOT+'/data.json')); sec=json.load(open(ROOT+'/server/secret.json'))
def fp(p): return p[:4]+'-'+p[4:]
F=Font(name='Arial',size=10); FB=Font(name='Arial',size=10,bold=True); FH=Font(name='Arial',size=10,bold=True,color='FFFFFF')
HF=PatternFill('solid',start_color='8E1219'); INP=PatternFill('solid',start_color='FFFF00')
thin=Side(style='thin',color='E3D5B0'); BD=Border(left=thin,right=thin,top=thin,bottom=thin)
wb=Workbook(); ws=wb.active; ws.title='Baca dulu'
ws['A1']='Daftar PIN Forum Surau SLS 2027 (RAHASIA, hanya untuk panitia)'; ws['A1'].font=Font(name='Arial',size=14,bold=True,color='8E1219')
ws['A3']='Alamat situs (isi sekali)'; ws['A3'].font=FB
ws['B3']='https://ISI-ALAMAT-NETLIFY-KAMU.netlify.app'; ws['B3'].fill=INP; ws['B3'].font=Font(name='Arial',size=10,color='0000FF')
notes=['Isi kolom kuning di atas dengan alamat situs. Semua kolom "Pesan siap kirim" di tab lain ikut terisi otomatis.',
'Kirim pesan itu ke tiap orang lewat chat pribadi. Jangan tempel daftar PIN di grup WhatsApp, karena semua anggota grup akan bisa masuk sebagai orang lain.',
'PIN terdiri dari 8 huruf/angka. Huruf besar atau kecil dan tanda strip tidak berpengaruh saat mengetik. Huruf I, L, O dan angka 0, 1 sengaja tidak dipakai agar tidak tertukar.',
'Kalau PIN hilang atau terkunci (5 kali salah = terkunci 10 menit): panitia masuk ke situs, tab "Akun & PIN", lalu tekan Reset PIN. PIN baru tampil sekali di layar.',
'Berkas ini hanya menyimpan PIN awal. Setelah PIN di-reset atau diganti sendiri oleh pemiliknya, PIN di berkas ini tidak berlaku lagi.',
'Simpan berkas ini di tempat yang aman, dan hapus setelah semua PIN terkirim.']
for i,t in enumerate(notes): c=ws.cell(row=5+i,column=1,value=f'{i+1}. '+t); c.font=F; c.alignment=Alignment(wrap_text=True,vertical='top'); ws.merge_cells(start_row=5+i,start_column=1,end_row=5+i,end_column=2); ws.row_dimensions[5+i].height=44
ws.column_dimensions['A'].width=34; ws.column_dimensions['B'].width=70
def table(name,headers,rows,widths,msgcol=None):
    s=wb.create_sheet(name)
    for j,h in enumerate(headers,1):
        c=s.cell(row=1,column=j,value=h); c.font=FH; c.fill=HF; c.alignment=Alignment(horizontal='center',vertical='center',wrap_text=True); c.border=BD
    s.row_dimensions[1].height=30
    for i,r in enumerate(rows,2):
        for j,v in enumerate(r,1):
            c=s.cell(row=i,column=j,value=v); c.font=F; c.border=BD; c.alignment=Alignment(vertical='center',wrap_text=(j==msgcol))
            if headers[j-1]=='PIN': c.font=Font(name='Consolas',size=11,bold=True); c.alignment=Alignment(horizontal='center',vertical='center')
    for j,w in enumerate(widths,1): s.column_dimensions[chr(64+j)].width=w
    s.freeze_panes='A2'; s.auto_filter.ref=f'A1:{chr(64+len(headers))}{len(rows)+1}'
    return s
# Peserta
rows=[];n=0
for g in D['groups']:
    for m in g['mentees']:
        n+=1; r=n+1
        msg=f'="Halo "&D{r}&", ini akun Forum Surau SLS kamu. Buka "&\'Baca dulu\'!$B$3&", pilih Peserta, cari namamu, lalu masukkan PIN: "&F{r}&". Jangan dibagikan ke siapa pun. Kalau lupa atau terkunci, hubungi panitia."'
        rows.append([n,f"{g['id']}. {g['name']}",g['mentor'],m['n'],m['pt'],fp(sec['pin']['peserta|'+m['id']]),msg])
table('Peserta',['No','Nagari','Mentor','Nama peserta','Asal kampus','PIN','Pesan siap kirim (salin)'],rows,[5,20,26,34,38,14,90],7)
rows=[];n=0
for g in D['groups']:
    n+=1; r=n+1
    msg=f'="Halo "&C{r}&", ini akun mentor Forum Surau SLS kamu untuk Nagari "&B{r}&". Buka "&\'Baca dulu\'!$B$3&", pilih Mentor, cari namamu, lalu masukkan PIN: "&D{r}&". Jangan dibagikan ke siapa pun."'
    rows.append([n,f"{g['id']}. {g['name']}",g['mentor'],fp(sec['pin']['mentor|g%d'%g['id']]),msg])
table('Mentor',['No','Nagari','Mentor','PIN','Pesan siap kirim (salin)'],rows,[5,22,28,14,90],5)
PL=json.load(open(ROOT+'/server/panitia_list.json'))
rows=[[x['nama'],x['id'],fp(sec['pin']['panitia|'+x['id']])] for x in PL]
table('Panitia',['Akun','ID (internal)','PIN'],rows,[24,18,14])
wb.save(ROOT+'/server/DAFTAR_PIN_RAHASIA.xlsx'); print('ok',n)
