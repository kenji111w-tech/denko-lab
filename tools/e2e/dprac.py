from playwright.sync_api import sync_playwright
errs=[]; same=0; total=0
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':390,'height':844})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8770/'); pg.wait_for_timeout(200)
    units=pg.evaluate("__dbg.ROAD.flatMap((S,i)=>S.units.map((U,j)=>[i,j,(U.topics||[]).length]))")
    for i,j,nt in units:
        for c in range(nt):
            pg.evaluate(f"__dbg.roadUnit(__dbg.ROAD[{i}],__dbg.ROAD[{i}].units[{j}])"); pg.locator('.chip').nth(c).click()
            prev=None
            for k in range(12):
                pr=pg.evaluate("(()=>{const p=window.__cur.prob;return p.text+'|'+[...p.choices].sort().join('|')})()")
                if pr==prev: same+=1
                prev=pr; total+=1
                pg.locator('.exam-choice').first.click(); pg.click('text=つぎの問題')
    print('exam practice', total, 'same-in-a-row', same, errs)
