"""The visitor counter, on the built site (docs/) as if it were rabblings.com. Nothing is sent: every report is caught here.
     python3 tests/counts.py [<Red Baron's game folder>]"""
import json,mimetypes,os,sys,glob
from playwright.sync_api import sync_playwright
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','docs');n=bad=0
def check(ok,t):
    global n,bad;n+=1
    if not ok: bad+=1;print('FAIL',t)
def site(ctx,got):
    def go(r):
        u=r.request.url.split('?')[0]
        if 'page_views' in u:
            if r.request.method=='POST': got.append(json.loads(r.request.post_data))
            return r.fulfill(status=201,body='')
        if not u.startswith('https://rabblings.com/'): return r.abort()
        p=os.path.join(D,u[len('https://rabblings.com/'):]);p=os.path.join(p,'index.html') if os.path.isdir(p) else p
        if not os.path.exists(p): return r.fulfill(status=404,body='')
        r.fulfill(body=open(p,'rb').read(),content_type=mimetypes.guess_type(p)[0] or 'text/plain')
    ctx.route('**/*',go)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);R=lambda g,k,s:[x for x in g if x['kind']==k and s in x['path']]
    def ctx(init=None):
        c=b.new_context(viewport={'width':900,'height':650},service_workers='block');g=[];site(c,g)
        if init: c.add_init_script(init)
        return c,c.new_page(),g
    c,pg,g=ctx()
    for path in ['','engine/','engine/theatres/index.html','engine/doom/index.html','engine/underworld/index.html','engine/xeen/index.html','engine/battletech/index.html','engine/mw2/index.html','engine/docs/rules.html','tools/split/']:
        k=len(g);pg.goto('https://rabblings.com/'+path);pg.wait_for_timeout(900);new=g[k:];check(len(new)==1 and new[0]['kind']=='view' and new[0]['path']=='/'+path,'one view for /%s: %s'%(path,new))
    check([x['new_visit'] for x in g].count(True)==1,'one visit for the whole tour')
    k=len(g)
    for path in ['doom','aces','aotd','battletech','mw2','quarantine','redbaron','thunder','underworld','xeen']:
        pg.goto('https://rabblings.com/engine/%s/index.html'%path);pg.wait_for_timeout(700);pg.mouse.click(5,5);pg.wait_for_timeout(5500)
    check(not [x for x in g[k:] if x['kind']=='start'],'a game waiting for its files is not started: %s'%[x['path'] for x in g[k:] if x['kind']=='start'])
    k=len(g);pg.goto('https://rabblings.com/engine/edefence/index.html');pg.wait_for_timeout(33000);check(not R(g[k:],'start','edefence'),'a page left alone is not a start')
    pg.mouse.click(300,300);pg.wait_for_timeout(36000);check(len(R(g[k:],'start','edefence'))==1,'half a minute of use is a start')
    pg.reload();pg.mouse.click(300,300);pg.wait_for_timeout(34000);check(len(R(g[k:],'start','edefence'))==1,'once a visit')
    k=len(g);pg.goto('https://rabblings.com/engine/');pg.evaluate("document.getElementById('frame').src='doom/index.html'");pg.wait_for_timeout(1500);check(len(R(g[k:],'view','/doom/'))==1,'a game in the engine page\'s frame is counted')
    c.close()
    for init,why in [("localStorage.setItem('rb_nocount','1')",'the owner\'s own browser'),("Object.defineProperty(navigator,'doNotTrack',{get:()=>'1'})",'Do Not Track')]:
        c,pg,g=ctx(init);pg.goto('https://rabblings.com/engine/doom/index.html');pg.wait_for_timeout(900);check(not g,'nothing sent: '+why);c.close()
    if len(sys.argv)>1:
        A=sys.argv[1]+'/Data';fs=[A+'/'+f for f in ['rb.vol','3dpatch/3dpatch.vol','Acspecs.dat','FMPARAMS.DAT','FMPARAM3.DAT','rbshell.vol','OBJDAT.DAT','squadron.dat','Pilots.dat']]+[A+'/BARON%d.TED'%i for i in range(5)]
        c,pg,g=ctx();pg.goto('https://rabblings.com/engine/redbaron/index.html');pg.wait_for_timeout(900);pg.locator('#loadbox input[type=file]:not([webkitdirectory])').first.set_input_files([f for f in fs if os.path.exists(f)]);pg.wait_for_timeout(900);pg.locator('#loadbox button:has-text("Open the hangar")').click()
        for _ in range(90):
            pg.wait_for_timeout(1000)
            if R(g,'start','redbaron'): break
        check(len(R(g,'start','redbaron'))==1,'Red Baron with its files is started');c.close()
    b.close()
print('counts: %d of %d passed'%(n-bad,n));sys.exit(1 if bad else 0)
