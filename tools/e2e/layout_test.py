# 確認テスト（1・3・8章）を文字「大きい」390×844で最後まで答え、横はみ出し・エラーを見る
import asyncio
from playwright.async_api import async_playwright
CHK="""()=>{const o=[];document.querySelectorAll('main *, .overlay *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>391||b.left<-1))o.push((e.className.baseVal??e.className)+':'+Math.round(b.right))});return {sw:document.documentElement.scrollWidth,o:o.slice(0,3)}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8770/')
    await pg.evaluate("localStorage.setItem('denko-lab-v1',JSON.stringify({big:true,chap:Object.fromEntries([...Array(9)].map((_,i)=>[i+1,{solved:5,lesson:true}]))}))")
    await pg.goto('http://127.0.0.1:8770/'); await pg.wait_for_timeout(400)
    bad=[]
    async def chk(tag):
      r=await pg.evaluate(CHK)
      if r['sw']>390 or r['o']: bad.append((tag,r))
    async def run(tag,maxq=50):
      for q in range(maxq):
        c=pg.locator('.choice:not([disabled]):visible')
        ck=pg.locator('main button:has-text("確かめる"):visible')
        await pg.wait_for_timeout(150)
        if await c.count(): await c.nth(q%await c.count()).click()
        elif await ck.count(): await ck.first.click()
        else: break
        await pg.wait_for_timeout(120); await chk(f'{tag}q{q}')
        if q==0: await pg.screenshot(path=f'/tmp/E_{tag}_q.png',full_page=True)
        nx=pg.locator('main .btn.primary:visible, main .btn.go:visible')
        if await nx.count(): await nx.last.click(); await pg.wait_for_timeout(120)
      await chk(f'{tag}end'); await pg.screenshot(path=f'/tmp/E_{tag}_end.png',full_page=True)
    for n in (1,3,8):
      await pg.evaluate(f'__dbg.chapter({n})'); await pg.wait_for_timeout(150)
      t=pg.locator('main button:has-text("確認テスト")')
      if await t.count(): await t.first.click(); await pg.wait_for_timeout(150); await run(f't{n}',8)
    await pg.evaluate('__dbg.roadMap()'); await pg.wait_for_timeout(150)
    await pg.locator('main button.chap.unit:not(.review-card)').nth(0).click(); await pg.wait_for_timeout(150)
    await pg.locator('main button.step:has-text("ミニ模試")').click(); await pg.wait_for_timeout(150); await run('mini',12)
    await pg.evaluate('__dbg.roadMap()'); await pg.wait_for_timeout(150)
    a=pg.locator('main button:has-text("全範囲")')
    print('all btn',await a.count())
    if await a.count():
      await a.first.click(); await pg.wait_for_timeout(150)
      s=pg.locator('main button.step:has-text("模試")')
      if await s.count(): await s.first.click(); await pg.wait_for_timeout(150)
      await run('all',60)
    print('bad',bad[:8],len(bad),'errs',errs)
    await b.close()
asyncio.run(main())
