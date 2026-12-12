from playwright.sync_api import sync_playwright
import random, sys
big = sys.argv[1]=='big'
errs=[]; probs=[]
CHECK=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'check.js')).read()
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':360,'height':740}, has_touch=True)
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
    pg.goto('http://localhost:8770/')
    pg.evaluate("b=>localStorage.setItem('denko-lab-v1',JSON.stringify({big:b,chap:Object.fromEntries([...Array(9)].map((_,i)=>[i+1,{passed:true}]))}))", big)
    pg.goto('http://localhost:8770/'); pg.wait_for_timeout(300)
    def chk(n):
        r=pg.evaluate(CHECK)
        if r: probs.append((n,r))
    def close(): pg.evaluate("document.querySelectorAll('.overlay').forEach(o=>o.remove())")
    chk('title')
    for n in range(1,10):
        pg.evaluate(f"__dbg.chapter({n})"); chk(f'ch{n}')
        i=0
        while i<12:
            try: pg.evaluate(f"__dbg.lesson({n},{i})")
            except Exception: break
            pg.wait_for_timeout(80); chk(f'L{n}-{i}')
            for k in range(20):
                els=pg.locator('#app button:visible')
                c=els.count()
                if not c: break
                e=els.nth(random.randrange(c))
                t=e.inner_text()
                if 'もどる' in t or 'つぎへ' in t or 'まえへ' in t or '練習へ' in t: continue
                try: e.click(timeout=800, force=True)
                except Exception: pass
                pg.wait_for_timeout(10)
            chk(f'L{n}-{i}-m'); close(); i+=1
        pg.evaluate(f"__dbg.practice({n},0,null)"); pg.wait_for_timeout(60); chk(f'P{n}')
    units=pg.evaluate("__dbg.ROAD.flatMap((S,i)=>S.units.map((U,j)=>[i,j,(U.topics||[]).length]))")
    for i,j,nt in units:
        pg.evaluate(f"__dbg.roadUnit(__dbg.ROAD[{i}],__dbg.ROAD[{i}].units[{j}])"); pg.wait_for_timeout(50); chk(f'R{i}-{j}')
        if pg.locator('.memo-toggle, button:has-text("おぼえる")').count():
            try: pg.locator('button:has-text("おぼえる")').first.click(timeout=800); pg.wait_for_timeout(50); chk(f'R{i}-{j}-memo')
            except Exception: pass
        for c in range(min(nt,3)):
            pg.evaluate(f"__dbg.roadUnit(__dbg.ROAD[{i}],__dbg.ROAD[{i}].units[{j}])"); pg.locator('.chip').nth(c).click(); pg.wait_for_timeout(40); chk(f'R{i}-{j}-c{c}')
            pg.locator('.exam-choice').first.click(); chk(f'R{i}-{j}-c{c}-ans')
    for x in probs[:20]: print(x)
    print('probs', len(probs), 'errs', errs[:5])
