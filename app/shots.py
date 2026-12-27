"""앱 화면(www)을 터치 모드로 실행해 확인·스크린샷"""
import pathlib,threading,functools,http.server
from playwright.sync_api import sync_playwright
here=pathlib.Path(__file__).parent
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(here/'www'))
H.func.log_message=lambda self,f,*a:("404" in str(a)) and print("404 요청:",self.path)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=br.new_context(viewport={'width':960,'height':540},device_scale_factor=2,has_touch=True,is_mobile=True)
    pg=c.new_page(); errs=[]; ext=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('response',lambda r:r.status>=400 and errs.append(r.url)); pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.on('request',lambda r:r.url.startswith(('http://127.0.0.1','data:','blob:')) or ext.append(r.url))
    pg.goto('http://127.0.0.1:8765/'); pg.wait_for_timeout(1500)
    s=lambda n:pg.screenshot(path=str(here/'store'/n))
    s('screenshot-1-menu.png')
    pg.tap('#startBtn'); pg.wait_for_timeout(5000); s('screenshot-2-play.png')
    pg.evaluate("appBack()"); paused=pg.evaluate("S.paused"); pg.evaluate("appBack()"); resumed=not pg.evaluate("S.paused")
    pg.evaluate("player.hp=1e9")
    pg.evaluate("S.t=0;spawnBoss&&0")
    pg.evaluate("toMenu()"); pg.tap('#rushBtn'); pg.tap('#startBtn'); pg.wait_for_timeout(300); pg.evaluate("player.hp=1e9"); pg.wait_for_timeout(8000); s('screenshot-3-boss.png')
    print('오류',errs,'| 외부 요청',ext,'| 뒤로가기 일시정지/재개',paused,resumed)
    br.close()
srv.shutdown()
