# 押せる所が44px未満のものを、全画面で数える（python3 tools/e2e/tap44.py [しぼりこみ]）
from playwright.sync_api import sync_playwright
import collections, sys
SMALL="""()=>{const out=[];const sel='#app button, #app input, #app select, #app [data-id], #app .term, #app [role=button], #app circle.hit, #app .t-hit';
for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect(); if(!r.width||!r.height) continue; if(e.closest('[hidden]')) continue;
 const w=r.width,h=r.height; if(w<44||h<44){ const c=(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||''; out.push(c+'|'+e.tagName+'|'+Math.round(w)+'x'+Math.round(h)); }}
return out;}"""
res=collections.Counter()
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':360,'height':740})
    pg.goto('http://localhost:8770/'); pg.wait_for_timeout(300)
    def scan(where):
        for x in pg.evaluate(SMALL): res[(x, where.split(' ')[0])]+=1
    scan('title'); D="window.__dbg."
    nL=pg.evaluate("Object.fromEntries(Object.entries(window.__dbg.LESSONS).map(([k,v])=>[k,v.length]))")
    for n in sorted(nL, key=int):
        pg.evaluate(f"{D}chapter({n})"); scan(f'ch{n}')
        for i in range(nL[n]):
            pg.evaluate(f"{D}lesson({n},{i})"); pg.wait_for_timeout(80); scan(f'L{n}-{i}')
        try: pg.evaluate(f"{D}practice({n},0)"); pg.wait_for_timeout(80); scan(f'P{n}')
        except Exception as e: pass
    pg.evaluate(D+"words()"); scan('words')
flt=sys.argv[1] if len(sys.argv)>1 else ""
for (k,w),c in sorted(res.items(), key=lambda x:-x[1]):
    # pic-btn sm・hswb・ことばのリンクは ::after で上下44pxの押せる所があるので除く
    if flt in w and not any(x in k for x in ("term", "pic-btn sm", "hswb")): print(c, w, k)
