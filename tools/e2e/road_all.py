from playwright.sync_api import sync_playwright
errs=[]; notes=[]
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':390,'height':844})
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
    pg.goto('http://localhost:8770/'); pg.evaluate("localStorage.clear()"); pg.goto('http://localhost:8770/'); pg.wait_for_timeout(200)
    units=pg.evaluate("__dbg.ROAD.flatMap((S,i)=>S.units.map((U,j)=>[i,j,U.title,U.topics||null]))")
    total=0
    for i,j,title,topics in units:
        if not topics: continue
        pg.evaluate(f"__dbg.roadUnit(__dbg.ROAD[{i}],__dbg.ROAD[{i}].units[{j}])")
        nchips=pg.locator('.chip').count()
        if nchips!=len(topics): notes.append(f'{title}: chips {nchips} != topics {len(topics)}')
        for c in range(nchips):
            pg.evaluate(f"__dbg.roadUnit(__dbg.ROAD[{i}],__dbg.ROAD[{i}].units[{j}])"); pg.locator('.chip').nth(c).click()
            for k in range(8):
                pr=pg.evaluate("window.__cur.prob"); n=pg.locator('.exam-choice').count()
                if n!=len(pr['choices']): notes.append(f'{title} choices mismatch')
                wrong=k%2==1
                pick=(pr['answer']+1)%n if wrong else pr['answer']
                pg.locator('.exam-choice').nth(pick).click()
                ok=pg.query_selector('.feedback.ok') is not None
                if ok==wrong: notes.append(f'{title} {pr["topic"]}: feedback wrong ok={ok} wrong={wrong}')
                # 解説が空でない、選択肢に重複なし
                if not pr.get('explain'): notes.append(f'{title} {pr["topic"]}: explain empty')
                if len(set(pr['choices']))!=len(pr['choices']): notes.append(f'{title}: dup choices {pr["choices"]}')
                total+=1
                pg.click('text=つぎの問題')
            cnt=pg.inner_text('.counter')
            if cnt!='正解 4 / 8': notes.append(f'{title} chip{c} counter {cnt}')
        # ミニ模試：7問正解・3問まちがい → 70点
        pg.evaluate(f"__dbg.roadUnit(__dbg.ROAD[{i}],__dbg.ROAD[{i}].units[{j}])"); pg.click('text=② ミニ模試（10問）')
        for k in range(10):
            pr=pg.evaluate("window.__cur.prob"); n=pg.locator('.exam-choice').count()
            pg.locator('.exam-choice').nth(pr['answer'] if k<7 else (pr['answer']+1)%n).click()
        sc=pg.inner_text('.score')
        if sc!='70 点': notes.append(f'{title} mock score {sc}')
    print('questions answered', total)
    br.close()
print('notes', notes[:20], len(notes)); print('errs', errs[:5])
