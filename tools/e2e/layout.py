# 練習（9章×2問、配線は「確かめる」まで）と試験練習（18単元×3問）を文字「大きい」390×844で開いて答え、横にはみ出す要素・エラーがないかを見る
import asyncio
from playwright.async_api import async_playwright
CHK="""()=>{const o=[];document.querySelectorAll('main *, .overlay *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>391||b.left<-1))o.push((e.className.baseVal??e.className)+':'+Math.round(b.right))});return {sw:document.documentElement.scrollWidth,o:o.slice(0,3)}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8770/'); await pg.wait_for_timeout(500); await pg.click('text=文字の大きさ')
    bad=[]
    async def chk(tag):
      r=await pg.evaluate(CHK)
      if r['sw']>390 or r['o']: bad.append((tag,r))
    for n in range(1,10):
      for i in range(2):
        await pg.evaluate(f'__dbg.practice({n},{i})'); await pg.wait_for_timeout(200); await chk(f'p{n}.{i}')
        if i==0: await pg.screenshot(path=f'/tmp/D_p{n}.png',full_page=True)
        ck=pg.locator('button:has-text("確かめる")')
        if await ck.count(): await ck.first.click(); await pg.wait_for_timeout(200); await chk(f'p{n}.{i}fb')
        c=pg.locator('.choice:not([disabled]):visible')
        if await c.count(): await c.last.click(); await pg.wait_for_timeout(150); await chk(f'p{n}.{i}ans')
        if i==0: await pg.screenshot(path=f'/tmp/D_p{n}b.png',full_page=True)
    # 試験練習
    await pg.evaluate('__dbg.roadMap()'); await pg.wait_for_timeout(200); await chk('road')
    units=await pg.locator('main button.chap.unit:not(.review-card)').count()
    for u in range(units):
      await pg.evaluate('__dbg.roadMap()'); await pg.wait_for_timeout(150)
      await pg.locator('main button.chap.unit:not(.review-card)').nth(u).click(); await pg.wait_for_timeout(150); await chk(f'u{u}')
      if not await pg.locator('main button.step').count(): continue
      st=pg.locator('main button.step').first
      await st.click(); await pg.wait_for_timeout(200); await chk(f'u{u}p')
      for q in range(3):
        c=pg.locator('.choice:not([disabled]):visible')
        if not await c.count(): break
        await c.last.click(); await pg.wait_for_timeout(120); await chk(f'u{u}q{q}')
        if q==0: await pg.screenshot(path=f'/tmp/D_u{u}.png',full_page=True)
        nx=pg.locator('main .btn.primary:visible')
        if await nx.count(): await nx.last.click(); await pg.wait_for_timeout(120)
    print('units',units,'bad',bad[:10],len(bad),'errs',errs)
    await b.close()
asyncio.run(main())
