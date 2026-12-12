from playwright.sync_api import sync_playwright
def tap_term(pg, tid):
    el=pg.query_selector(f'g[data-term="{tid}"] .t-dot'); b=el.bounding_box(); pg.mouse.click(b['x']+b['width']/2, b['y']+b['height']/2)
def color(pg,c):
    if pg.query_selector('.colors'): pg.click('.col >> nth=%d'%{'k':0,'w':1,'r':2}[c])
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':360,'height':740}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8770/'); pg.wait_for_timeout(200)
    tot=ok=over=0
    for n in [3,4,5,6,7]:
        for i in range(6):
            try: pg.evaluate(f"__dbg.practice({n},{i})"); pg.wait_for_timeout(80)
            except Exception: continue
            pr=pg.evaluate("window.__cur && window.__cur.prob")
            if not pr or not pr.get('solution'): continue
            try:
                for w in pr['solution']: color(pg,w.get('color','k')); tap_term(pg,w['a']); tap_term(pg,w['b'])
            except Exception as e: continue
            ids=pg.evaluate("()=>[...document.querySelectorAll('.wire:not(.fixed)')].map(g=>g.dataset.wire)")
            for wid in ids:
                for f in (0.3,0.5,0.7):
                    pt=pg.evaluate("""([id,f])=>{const g=document.querySelector(`[data-wire="${id}"]`);const pth=g.querySelector('.w-core');const L=pth.getTotalLength();const a=pth.getPointAtLength(L*f);const m=pth.getScreenCTM();const A=new DOMPoint(a.x,a.y).matrixTransform(m);return [A.x,A.y]}""",[wid,f])
                    # is a terminal or part under this point? skip those (terminal tap has priority by design)
                    hit=pg.evaluate("([x,y])=>{const e=document.elementFromPoint(x,y);if(e&&e.closest('[data-part]'))return 'part';const sv=document.querySelector('[data-wire]').ownerSVGElement;const m=sv.getScreenCTM().inverse();const P=new DOMPoint(x,y).matrixTransform(m);for(const t of sv.querySelectorAll('[data-term] .t-dot')){const cx=+t.getAttribute('cx'),cy=+t.getAttribute('cy');if(Math.hypot(cx-P.x,cy-P.y)<30)return 'term'}return ''}",pt)
                    if hit: continue
                    pg.evaluate("()=>{}")
                    pg.mouse.click(pt[0],pt[1]); pg.wait_for_timeout(40)
                    sel=pg.evaluate("()=>{const g=document.querySelector('.wire.sel');return g?g.dataset.wire:null}")
                    tot+=1
                    if sel==wid: ok+=1
                    elif sel is None: print('none',n,i,wid,f)
                    else:
                        # ほかの線との距離（重なっているなら、どちらが選ばれても見分けられない）
                        d=pg.evaluate("""([id,o,f])=>{const P=i=>document.querySelector(`[data-wire="${i}"] .w-core`);const a=P(id).getPointAtLength(P(id).getTotalLength()*f);let m=1e9;const q=P(o),L=q.getTotalLength();for(let s=0;s<=L;s+=1){const b=q.getPointAtLength(s);m=Math.min(m,Math.hypot(a.x-b.x,a.y-b.y))}return m}""",[wid,sel,f])
                        if d<2: over+=1
                        else: print('wrong',n,i,wid,sel,f,'dist',round(d,1))
                    if sel: pg.mouse.click(pt[0],pt[1]); pg.wait_for_timeout(30)
    print('taps',tot,'ok',ok,'overlap',over,errs)
