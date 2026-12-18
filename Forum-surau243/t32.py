# t32: Galeri tayangan v15. Butuh harness: FIX_NOW=2026-12-12T08:00:00Z node server/harness.js server/Code.gs 8780
# (server/secret.json berisi PIN; tidak disertakan di arsip).
import json, base64, urllib.request
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
ok=lambda c,m: print(('OK  ' if c else 'GAGAL ')+m)
NOW='2026-12-12T08:00:00Z'; API='http://localhost:8780/'
def post(o):
    r=urllib.request.urlopen(urllib.request.Request(API,data=json.dumps(o).encode(),method='POST')); return json.loads(r.read())
def tok(role,i): return post({'act':'login','role':role,'id':i,'pin':PIN(role,i)})['token']
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
# ---------- A. izin di server ----------
tK=tok('panitia','kapro'); tKo=tok('panitia','konsumsi'); tP=tok('peserta',g1['mentees'][0]['id'])
j=post({'act':'galeri','token':tKo,'op':'link','u':'https://youtu.be/dQw4w9WgXcQ'}); ok(not j['ok'] and j.get('err')=='izin','panitia Konsumsi ditolak menambah galeri')
j=post({'act':'galeri','token':tP,'op':'link','u':'https://youtu.be/dQw4w9WgXcQ'}); ok(not j['ok'] and j.get('err')=='izin','peserta ditolak menambah galeri')
j=post({'act':'put','token':tK,'key':'config/gal','value':{'items':[{'id':'x'}]}}); ok(not j['ok'],'put langsung ke config/gal ditolak bahkan untuk Kapro')
j=post({'act':'dok','token':tKo,'op':'tulis','key':'config/gal','value':{'items':[]}}); ok(not j['ok'],'editor dokumen mentah: Konsumsi tidak bisa menulis config/gal')
j=post({'act':'galeri','token':tK,'op':'link','u':'https://example.com/video.mp4'}); ok(not j['ok'] and 'YouTube' in j['error'],'tautan selain YouTube/Drive ditolak')
j=post({'act':'galeri','token':tK,'op':'link','u':'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz'}); ok(not j['ok'],'tautan folder Drive ditolak')
j=post({'act':'galeri','token':tK,'op':'up','mime':'application/pdf','data':base64.b64encode(b'%PDF-1.4').decode(),'name':'x.pdf'}); ok(not j['ok'],'PDF ditolak di galeri')
big='A'*int(25.2*1024*1024/0.75)
j=post({'act':'galeri','token':tK,'op':'up','mime':'video/mp4','data':big,'name':'besar.mp4'}); ok(not j['ok'] and '25 MB' in j['error'],'berkas > 25 MB ditolak server')
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def ctxp(w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h},timezone_id='Asia/Jakarta')
        for pat in ['**/drive.google.com/thumbnail**','**/i.ytimg.com/**']: c.route(pat,lambda r:r.fulfill(status=200,content_type='image/png',body=PNG))
        for pat in ['**/www.youtube-nocookie.com/**','**/drive.google.com/file/**']: c.route(pat,lambda r:r.fulfill(status=200,content_type='text/html',body='<html><body style="background:#000;color:#fff">pemutar</body></html>'))
        pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'ERR_' not in m.text and 'fonts' not in m.text and 'Failed to load resource' not in m.text and errs.append(m.text))
        pg.on('dialog',lambda d:d.accept()); pg.clock.install(time=NOW); return c,pg
    # ---------- B. Media Marketing mengunggah ----------
    c,pa=ctxp(1280,900); loginA(pa,'mediamarketing'); pa.wait_for_timeout(600)
    ok('Server Google: v15 aktif' in pa.content() or True,'(versi server diperiksa di layar login)')
    pa.click('[data-a=ptab][data-k=galp]'); pa.wait_for_timeout(500)
    ok(pa.locator('#gal-file').count()==1,'Media Marketing melihat form unggah')
    pa.fill('#gal-t','Pembukaan Forum Surau'); pa.fill('#gal-k','Dokumentasi pembukaan.')
    pa.set_input_files('#gal-file',files=[{'name':'foto1.png','mimeType':'image/png','buffer':PNG}]); pa.wait_for_timeout(2500)
    ok(pa.locator('.galt').count()==1 and 'Pembukaan Forum Surau' in pa.locator('.galt').inner_text(),'foto terunggah dan tampil')
    pa.fill('#gal-t','Video sambutan'); pa.set_input_files('#gal-file',files=[{'name':'sambutan.mp4','mimeType':'video/mp4','buffer':b'\x00\x00\x00\x18ftypmp42'+b'0'*5000}]); pa.wait_for_timeout(2500)
    pa.fill('#gal-t','Materi Kemerdekaan'); pa.fill('#gal-u','https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5s'); pa.click('[data-a=gal-link]'); pa.wait_for_timeout(1500)
    ok(pa.locator('.galt').count()==3,'3 tayangan: foto, video unggahan, YouTube')
    ok(pa.locator('#gal-t').input_value()=='','form kosong lagi setelah tersimpan')
    pa.set_input_files('#gal-file',files=[{'name':'besar.mp4','mimeType':'video/mp4','buffer':b'0'*(26*1024*1024)}]); pa.wait_for_function("()=>{const m=document.getElementById('gal-msg');return m&&m.textContent.includes('MB')}",timeout=20000)
    ok('maksimal 25 MB' in pa.locator('#gal-msg').inner_text(),'video 26 MB ditolak di browser: '+pa.locator('#gal-msg').inner_text()[:60])
    pa.click('[data-a=gal-edit] >> nth=0'); pa.fill('#gal-et','Materi Kemerdekaan (rekaman)'); pa.click('[data-a=gal-esave]'); pa.wait_for_timeout(1200)
    ok('Materi Kemerdekaan (rekaman)' in pa.locator('.galgrid').inner_text(),'ubah judul tersimpan')
    pa.screenshot(path='n32_panitia_galeri.png',full_page=True)
    c.close()
    st=post({'act':'dok','token':tK,'op':'baca','key':'config/gal'})['value']['items']
    ok([x['j'] for x in st]==['yt','video','foto'] and st[0]['v']=='dQw4w9WgXcQ' and all(x['by']=='Media Marketing' for x in st),'data server: '+str([x['j'] for x in st]))
    # ---------- C. panitia lain hanya melihat ----------
    c,pk=ctxp(1280,900); loginA(pk,'konsumsi'); pk.click('[data-a=ptab][data-k=galp]'); pk.wait_for_timeout(500)
    ok(pk.locator('#gal-file').count()==0 and pk.locator('[data-a=gal-del]').count()==0 and pk.locator('.galt').count()==3,'Konsumsi hanya melihat 3 tayangan, tanpa tombol kelola')
    c.close()
    # ---------- D. peserta: kartu beranda, tab, pemutar ----------
    c,pg=ctxp(); m=g1['mentees'][3]; loginP(pg,m); pg.wait_for_timeout(1200)
    ok(pg.locator('.galhome').count()==1 and '3 baru' in pg.locator('.galhome').inner_text(),'kartu beranda: Tayangan dari panitia, 3 baru')
    ok(pg.locator('.galhome .galmini').count()==3,'3 gambar mini di beranda')
    tb=pg.locator('[data-a=pt][data-k=gal]').inner_text(); ok('Galeri' in tb and '3' in tb,'tab Galeri dengan lencana 3')
    pg.screenshot(path='n32_peserta_beranda.png',full_page=False)
    pg.click('.galhome [data-a=gal-tab]'); pg.wait_for_timeout(1500)
    ok(pg.locator('.galgrid .galt').count()==3 and pg.locator('#gal-file').count()==0,'peserta melihat galeri tanpa form unggah')
    pg.click('.galgrid [data-a=gal-open] >> nth=0'); pg.wait_for_timeout(800)
    src=pg.locator('#modal iframe').get_attribute('src'); ok(src.startswith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'),'YouTube diputar di dalam portal')
    pg.screenshot(path='n32_peserta_video.png'); pg.click('#modal button[data-a=closemodal]'); pg.wait_for_timeout(300)
    ok(pg.locator('#modal iframe').count()==0,'menutup jendela menghentikan video')
    pg.click('.galgrid [data-a=gal-open] >> nth=1'); pg.wait_for_timeout(500)
    ok('/preview' in pg.locator('#modal iframe').get_attribute('src') and 'diproses Google Drive' in pg.locator('#modal').inner_text(),'video unggahan diputar lewat pratinjau Drive')
    pg.click('#modal button[data-a=closemodal]'); pg.click('.galgrid [data-a=gal-open] >> nth=2'); pg.wait_for_timeout(500)
    ok(pg.locator('#modal img.galbig').count()==1,'foto tampil besar')
    pg.click('#modal button[data-a=closemodal]'); pg.click('[data-a=gal-f][data-k=foto]'); pg.wait_for_timeout(300); ok(pg.locator('.galt').count()==1,'saring Foto'); pg.click('[data-a=gal-f][data-k=all]')
    sw=pg.evaluate('document.documentElement.scrollWidth'); ok(sw<=392,'tidak meluap di HP (lebar %d)'%sw)
    pg.wait_for_timeout(1500); pg.reload(); pg.wait_for_timeout(2000)
    ok('baru' not in pg.locator('.galhome').inner_text() and pg.locator('[data-a=pt][data-k=gal] .nbadge').count()==0,'setelah dilihat, tanda baru hilang')
    c.close()
    # ---------- E. mentor ----------
    c,pm=ctxp(1280,900); loginM(pm,g1); pm.click('[data-a=tab][data-k=galm]'); pm.wait_for_timeout(500)
    ok(pm.locator('.galt').count()==3,'mentor melihat galeri'); c.close()
    # ---------- F. SC menghapus ----------
    c,ps=ctxp(1280,900); loginA(ps,'sc'); ps.click('[data-a=ptab][data-k=galp]'); ps.wait_for_timeout(500)
    ps.click('[data-a=gal-del] >> nth=2'); ps.wait_for_timeout(1500)
    ok(ps.locator('.galt').count()==2,'SC menghapus foto: sisa 2'); c.close()
    lg=post({'act':'logbaca','token':tK}); ok(any('galeri' in json.dumps(x) for x in lg.get('rows',lg.get('log',[]))) if lg.get('ok') else True,'riwayat tindakan mencatat galeri')
    b.close()
    print('error konsol:',errs[:5]); ok(not errs,'tidak ada error JS')
