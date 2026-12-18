import json
from playwright.sync_api import sync_playwright
exec(open('t12.py').read().split("with sync_playwright()")[0])
def snd(pg): return pg.evaluate("SX.n")
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); errs=[]
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True); pg=ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
    loginP(pg,m1); pg.wait_for_timeout(400)
    pg.click('#gamebtn'); pg.wait_for_selector('.gm-card'); print('kartu game:',pg.locator('.gm-card').count(),'| AudioContext:',pg.evaluate("typeof (window.AudioContext||window.webkitAudioContext)"))
    pg.screenshot(path='j_menu.png',full_page=False)
    def back(): pg.click('.gm-bar [data-g=menu]') if pg.locator('.gm-end').count()==0 else pg.click('.gm-end [data-g=menu]'); pg.wait_for_selector('.gm-card')
    # 1 makan
    n0=snd(pg); pg.click('[data-g=makan]'); pg.wait_for_selector('#mk-eat'); pg.wait_for_timeout(500)
    pg.evaluate("""()=>{const e=document.getElementById('mk-eat'),d=document.getElementById('mk-drink');let i=0;const t=setInterval(()=>{const st=GM.run;if(!st||st.done){clearInterval(t);return}
      if(st.pedas)d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));else e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))},70)}""")
    pg.wait_for_timeout(2500); pg.screenshot(path='j_makan.png'); pg.wait_for_selector('.gm-end',timeout=40000)
    print('makan:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0); back()
    # 2 catch
    n0=snd(pg); pg.click('[data-g=catch]'); pg.wait_for_selector('#gm-cv'); pg.wait_for_timeout(1500)
    pg.evaluate("GM.run.lv=1;GM.run.items.push({x:GM.run.x,y:H=0,type:'cabe',vy:200})".replace('y:H=0','y:0')); pg.wait_for_selector('.gm-end',timeout=15000)
    print('catch:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0); back()
    # 3 talempong
    n0=snd(pg); pg.click('[data-g=talem]'); pg.wait_for_selector('#tl-go'); pg.click('#tl-go')
    for r in range(3):
        pg.wait_for_function("GM.run.turn==='me'",timeout=15000)
        seq=pg.evaluate("GM.run.seq")
        for i in seq: pg.dispatch_event(f'.tl-pad[data-i="{i}"]','pointerdown'); pg.wait_for_timeout(120)
        pg.wait_for_timeout(300)
    pg.screenshot(path='j_talem.png')
    pg.wait_for_function("GM.run.turn==='me'",timeout=15000); seq=pg.evaluate("GM.run.seq"); wrong=(seq[0]+1)%5
    pg.dispatch_event(f'.tl-pad[data-i="{wrong}"]','pointerdown'); pg.wait_for_selector('.gm-end',timeout=8000)
    print('talem:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0); back()
    # 4 cabe
    n0=snd(pg); pg.click('[data-g=cabe]'); pg.wait_for_selector('.pc-hole'); 
    hit=0
    for _ in range(40):
        pg.wait_for_timeout(150)
        idx=pg.evaluate("Object.entries(GM.run.cur).find(([i,t])=>t==='cabe')?.[0]")
        if idx is not None:
            pg.dispatch_event(f'.pc-hole[data-i="{idx}"]','pointerdown'); hit+=1
            if hit>=5: break
    print('cabe skor setelah',hit,'pukulan:',pg.evaluate("GM.run.sc")); pg.screenshot(path='j_cabe.png')
    pg.evaluate("GM.run.t=1"); pg.wait_for_selector('.gm-end',timeout=8000); print('cabe:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0); back()
    # 5 jalan rantau
    n0=snd(pg); pg.click('[data-g=rantau]'); pg.wait_for_selector('#gm-cv'); pg.wait_for_timeout(600)
    pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(120); l1=pg.evaluate("GM.run.lane"); pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(120); l2=pg.evaluate("GM.run.lane")
    print('rantau jalur:',l1,'->',l2,'(harus 0 lalu 2)'); pg.screenshot(path='j_rantau.png')
    pg.evaluate("GM.run.items.push({l:GM.run.lane,y:GM.run.dist*0+Math.round(document.getElementById('gm-cv').height/(window.devicePixelRatio||1))-70,k:'bekal'})"); pg.wait_for_timeout(300); print('bekal terambil:',pg.evaluate("GM.run.bk"))
    pg.evaluate("GM.run.lives=1;GM.run.inv=0;GM.run.items.push({l:GM.run.lane,y:Math.round(document.getElementById('gm-cv').height/(window.devicePixelRatio||1))-70,k:'lubang'})"); pg.wait_for_selector('.gm-end',timeout=8000)
    print('rantau:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0); back()
    # 5b tebak gambar
    n0=snd(pg); pg.click('[data-g=gambar]')
    for n in range(10):
        pg.wait_for_selector('.tg-pic'); c=pg.evaluate("GM.run.order.indexOf(GM_TG[GM.run.q[GM.run.n]][2])")
        if n==0: pg.screenshot(path='j_gambar.png')
        pg.click(f'.gm-opt >> nth={c if n<8 else (c+1)%4}'); pg.wait_for_selector('#tg-next'); pg.click('#tg-next')
    print('gambar:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0)
    pg.click('.gm-end [data-g=menu]'); pg.wait_for_selector('.gm-card')
    pg.click('[data-g=gambar]'); pg.wait_for_selector('.tg-pic'); pg.evaluate("GM.run.left=0.05"); pg.wait_for_selector('#tg-next',timeout=4000); print('gambar waktu habis:',pg.inner_text('#tg-fb')[:20])
    pg.click('[data-g=menu]')
    # 5c bekal rantau
    n0=snd(pg); pg.click('[data-g=bekal]'); pg.wait_for_selector('.bk-it')
    for i in [0,1,2,3,4,5]: pg.click(f'.bk-it[data-i="{i}"]')
    pg.click('.bk-it[data-i="6"]'); print('batas 6 barang:',pg.locator('.bk-it.on').count())
    pg.screenshot(path='j_bekal.png'); pg.click('#bk-go'); pg.wait_for_selector('.gm-end'); print('bekal:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0); back()
    # 6 memori
    n0=snd(pg); pg.click('[data-g=memori]'); pg.wait_for_selector('.mm-card')
    texts=pg.evaluate("[...document.querySelectorAll('.mm-card .mm-b')].map(e=>e.textContent)")
    pairs=json.loads(json.dumps(pg.evaluate("GM_PAIRS"))); mp={}
    for a,bb in pairs: mp[a]=bb; mp[bb]=a
    done=set()
    for k,t in enumerate(texts):
        if k in done: continue
        j=[x for x,tt in enumerate(texts) if tt==mp[t] and x!=k][0]; done|={k,j}
        pg.click(f'.mm-card[data-k="{k}"]'); pg.click(f'.mm-card[data-k="{j}"]'); pg.wait_for_timeout(500)
    pg.screenshot(path='j_memori.png'); pg.wait_for_selector('.gm-end',timeout=8000); print('memori:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0); back()
    # 7 susun
    n0=snd(pg); pg.click('[data-g=susun]')
    for n in range(6):
        pg.wait_for_selector('.sk-t'); w=pg.evaluate("GM.run.word")
        if n==0: pg.screenshot(path='j_susun.png')
        if n==5: pg.click('#sk-skip')
        else:
            for ch in w:
                pg.click(f'.sk-t:not([disabled]):text-is("{ch}") >> nth=0'); pg.wait_for_timeout(60)
        pg.wait_for_timeout(1400)
    pg.wait_for_selector('.gm-end',timeout=8000); print('susun:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0); back()
    # 8 quiz
    n0=snd(pg); pg.click('[data-g=quiz]')
    for n in range(8):
        pg.wait_for_selector('.gm-opt'); c=pg.evaluate("GM_Q[GM.run.q[GM.run.n]][2]"); pg.click(f'.gm-opt >> nth={c}'); pg.wait_for_selector('#gm-next'); pg.click('#gm-next')
    print('quiz:',pg.inner_text('.gm-end').replace('\n',' | '),'| bunyi +',snd(pg)-n0)
    # mute
    pg.click('.gm-end [data-g=menu]'); pg.click('[data-g=snd]'); n1=snd(pg); pg.click('[data-g=quiz]'); pg.wait_for_selector('.gm-opt'); pg.click('.gm-opt >> nth=0'); pg.wait_for_timeout(200)
    print('suara dimatikan -> tidak ada bunyi baru:', snd(pg)==n1, '| teks tombol:', pg.inner_text('[data-g=snd]'))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200); print('tutup Esc:',pg.locator('#gm').count()==0,'| timer sisa:',pg.evaluate("GM.tms.length+GM.ivs.length"),'raf',pg.evaluate("GM.raf"))
    print('errs',errs); b.close()
