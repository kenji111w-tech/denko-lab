from playwright.sync_api import sync_playwright
import json
errs=[]; notes=[]
def tap_term(pg, tid):
    el=pg.query_selector(f'g[data-term="{tid}"] .t-dot')
    if not el: raise Exception('no term '+tid)
    el.scroll_into_view_if_needed(); b=el.bounding_box(); pg.mouse.click(b['x']+b['width']/2, b['y']+b['height']/2)
def color(pg,c):
    if pg.query_selector('.colors'): pg.click('.col >> nth=%d'%{'k':0,'w':1,'r':2}[c])
def solve(pg, correct=True):
    pr=pg.evaluate("window.__cur.prob")
    kind=pr.get('kind')
    if kind=='quiz':
        a=pr['answer']; n=len(pr['choices']); pg.click('.choices .btn.choice >> nth=%d'%(a if correct else (a+1)%n)); return 'quiz'
    if kind=='diag':
        pg.click('text=原因を決める')
        idx=pr['causes'].index(pr['answer']) if correct else (pr['causes'].index(pr['answer'])+1)%len(pr['causes'])
        pg.click('.choices .btn.choice >> nth=%d'%idx); return 'diag'
    sol=pr['solution']
    if not correct: sol=sol[:-1]
    for w in sol:
        color(pg,w.get('color','k')); tap_term(pg,w['a']); tap_term(pg,w['b'])
    pg.click('button:has-text("確かめる")'); return 'build'
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':390,'height':844}, has_touch=True)
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
    pg.goto('http://localhost:8770/'); pg.evaluate("localStorage.clear()"); pg.goto('http://localhost:8770/')
    pg.click('text=はじめる')
    for n in range(1,10):
        chs=pg.locator('.chap')
        chs.nth(n-1).click(); pg.wait_for_timeout(80)
        # 練習 3問（1問目はわざとまちがえてから正解）
        pg.click('text=② 練習'); 
        for k in range(4):
            kind=solve(pg, correct=(k!=0))
            fb=pg.locator('.feedback').first
            ok=pg.query_selector('.feedback.ok') is not None
            if k==0 and kind=='build' and ok: notes.append(f'ch{n} 練習: 線を1本ぬいても正解になった {pg.evaluate("window.__cur.prob.title")}')
            if k>0 and not ok: notes.append(f'ch{n} 練習{k}: 正しく解いたのに不正解 {kind} {pg.evaluate("window.__cur.prob.title")} {pg.inner_text(".feedback")[:80]}')
            if k==0 and kind=='build':
                # 足りない線を足して正解に
                pr=pg.evaluate("window.__cur.prob"); w=pr['solution'][-1]; color(pg,w.get('color','k')); tap_term(pg,w['a']); tap_term(pg,w['b']); pg.click('button:has-text("確かめる")')
                if not pg.query_selector('.feedback.ok'): notes.append(f'ch{n}: 足した後も不正解 {pr["title"]}')
            if k==0 and kind=='diag':
                # まちがえたあと正しい答え
                pr=pg.evaluate("window.__cur.prob"); idx=pr['causes'].index(pr['answer']); pg.click('.choices .btn.choice >> nth=%d'%idx)
            if pg.locator('button:has-text("つぎの問題")').count(): pg.click('button:has-text("つぎの問題")')
        cnt=pg.inner_text('.counter'); 
        pg.click('text=‹ もどる')
        # 確認テスト
        pg.click('text=③ 確認テスト')
        for k in range(5):
            solve(pg, True); pg.wait_for_timeout(50)
            nb=pg.locator('.btn.go:visible').last; nb.click(); pg.wait_for_timeout(80)
        res=pg.inner_text('main')[:120].replace('\n',' ')
        if '合格' not in res: notes.append(f'ch{n} テスト不合格？ {res}')
        print(n, cnt, '|', res[:60])
        pg.click('text=‹ もどる'); pg.click('text=‹ もどる')
    print(pg.inner_text('main')[:400])
    br.close()
print('notes',notes); print('errs',errs)
