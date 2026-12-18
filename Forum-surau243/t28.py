import json,http.server,threading,sys
from playwright.sync_api import sync_playwright
def mk(ver):
    class H(http.server.BaseHTTPRequestHandler):
        def do_POST(s):
            b=json.dumps({"ok":True,"ver":ver,"pan":[],"ros":[]}).encode()
            s.send_response(200);s.send_header('Content-Type','text/plain');s.send_header('Access-Control-Allow-Origin','*');s.end_headers();s.wfile.write(b)
        def do_OPTIONS(s):
            s.send_response(200);s.send_header('Access-Control-Allow-Origin','*');s.send_header('Access-Control-Allow-Headers','*');s.end_headers()
        def log_message(*a):pass
    return H
res={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for i,ver in enumerate(['v14','v13','v15']):
        port=8800+i
        srv=http.server.HTTPServer(('127.0.0.1',port),mk(ver));threading.Thread(target=srv.serve_forever,daemon=True).start()
        pg=b.new_page()
        pg.add_init_script(f"window.SLS_API='http://127.0.0.1:{port}/exec'")
        pg.route("**/config.js",lambda r:r.fulfill(body=f"window.SLS_API='http://127.0.0.1:{port}/exec'",content_type='text/javascript'))
        pg.goto('file:///home/claude/nilai/web/index.html');pg.wait_for_timeout(1500)
        t=pg.locator('#svbadge').inner_text() if pg.locator('#svbadge').count() else 'TIDAK ADA'
        cls=pg.locator('#svbadge').get_attribute('class') if pg.locator('#svbadge').count() else ''
        res[ver]=(cls,t);srv.shutdown()
    b.close()
for k,v in res.items():print(k,v)
assert 'ok' in res['v14'][0] and 'v14 aktif' in res['v14'][1]
assert 'bad' in res['v13'][0] and 'Code_v14.gs' in res['v13'][1] and 'v13' in res['v13'][1]
assert 'ok' in res['v15'][0]
print('T28 LULUS')
