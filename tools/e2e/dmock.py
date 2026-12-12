from playwright.sync_api import sync_playwright
import collections
errs=[]; dups=[]; n=0
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':390,'height':844})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8770/'); pg.evaluate("localStorage.clear()"); pg.goto('http://localhost:8770/'); pg.wait_for_timeout(200)
    units=pg.evaluate("__dbg.ROAD.flatMap((S,i)=>S.units.map((U,j)=>[i,j,U.title,!!U.topics]))")
    for i,j,title,has in units:
        if not has: continue
        for run in range(3):
            pg.evaluate(f"__dbg.roadUnit(__dbg.ROAD[{i}],__dbg.ROAD[{i}].units[{j}])")
            b=pg.locator('button', has_text='ミニ模試')
            if not b.count(): break
            b.first.click(); pg.wait_for_timeout(50)
            texts=[]
            for q in range(10):
                texts.append(pg.inner_text('main'))
                pg.locator('.exam-choice').first.click(); pg.wait_for_timeout(15)
            c=collections.Counter(texts); d=[t for t,k in c.items() if k>1]; n+=1
            if d: dups.append((title,run,d[0][:80]))
    # 全範囲の模試
    print('mini mocks', n, 'dups', len(dups)); [print(x) for x in dups[:5]]; print(errs)
