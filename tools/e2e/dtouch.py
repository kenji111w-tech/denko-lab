# 指だけで配線の練習を解けるか（端子は交互に「タップ2回」と「なぞる」で線を引く）。python3 tools/e2e/dtouch.py
from playwright.sync_api import sync_playwright
res=[]; errs=[]
with sync_playwright() as p:
    br=p.chromium.launch(); ctx=br.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True); pg=ctx.new_page()
    cdp=ctx.new_cdp_session(pg)
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8770/'); pg.wait_for_timeout(300)
    def center(tid):
        el=pg.query_selector(f'g[data-term="{tid}"] .t-dot'); el.scroll_into_view_if_needed(); b=el.bounding_box(); return b['x']+b['width']/2, b['y']+b['height']/2
    def tap_term(tid): x,y=center(tid); pg.touchscreen.tap(x,y); pg.wait_for_timeout(250)
    def slide(a,b):
        x1,y1=center(a); x2,y2=center(b)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x1,'y':y1}]})
        for k in range(1,13): cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x1+(x2-x1)*k/12,'y':y1+(y2-y1)*k/12}]}); pg.wait_for_timeout(10)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); pg.wait_for_timeout(400)
    def color(c):
        if pg.query_selector('.colors'):
            e=pg.locator('.col').nth({'k':0,'w':1,'r':2}[c]); e.scroll_into_view_if_needed(); b=e.bounding_box(); pg.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2); pg.wait_for_timeout(30)
    for n in range(1,8):
        for i in range(4):
            try: pg.evaluate(f"__dbg.practice({n},{i})"); pg.wait_for_timeout(100)
            except Exception: continue
            pr=pg.evaluate("window.__cur && window.__cur.prob")
            if not pr or not pr.get('solution'): continue
            before=pg.locator('.wire:not(.fixed)').count()
            for k,w in enumerate(pr['solution']):
                color(w.get('color','k'))
                if k%2==0: tap_term(w['a']); tap_term(w['b'])
                else: slide(w['a'],w['b'])
            drawn=pg.locator('.wire:not(.fixed)').count()-before
            got=pg.evaluate("()=>window.__cur.bd.state.wires.filter(w=>!w.fixed).map(w=>[w.a,w.b].sort().join('-')+':'+(w.color||''))")
            want=sorted([ '-'.join(sorted([w['a'],w['b']]))+':'+(w.get('color') or '') for w in pr['solution']])
            if sorted(got)!=want: print('diff',n,i,sorted(got),want)
            e=pg.locator('button:has-text("確かめる")'); e.scroll_into_view_if_needed(); b=e.bounding_box(); pg.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2); pg.wait_for_timeout(200)
            ok=pg.query_selector('.feedback.ok') is not None
            txt=pg.inner_text('.feedback')[:60].replace('\n',' ') if pg.locator('.feedback').count() else ''
            res.append((n,i,len(pr['solution']),drawn,ok,'' if ok else txt))
    for r in res: print(r)
    print('ok',sum(1 for r in res if r[4]),'/',len(res),'errs',errs)
