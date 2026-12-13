# ミニ模試（10問）と全範囲の模試（20問）を文字「大きい」390×844で最後まで答え、横はみ出し・エラーを見る
import asyncio
from playwright.async_api import async_playwright
CHK="""()=>{const o=[];document.querySelectorAll('main *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>391||b.left<-1))o.push((e.className.baseVal??e.className)+':'+Math.round(b.right))});return {sw:document.documentElement.scrollWidth,o:o.slice(0,3)}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8770/'); await pg.evaluate("localStorage.setItem('denko-lab-v1',JSON.stringify({big:true}))"); await pg.goto('http://127.0.0.1:8770/'); await pg.wait_for_timeout(300)
    bad=[]
    for tag,sel in (('mini',None),('all','全範囲')):
      await pg.evaluate('__dbg.roadMap()'); await pg.wait_for_timeout(150)
      if tag=='mini':
        await pg.locator('main button.chap.unit:not(.review-card)').nth(0).click(); await pg.wait_for_timeout(150)
        await pg.locator('main button.step:has-text("ミニ模試")').click()
      else:
        txt=await pg.locator('main button:has-text("全範囲")').all_inner_texts(); print(txt)
        await pg.locator('main button:has-text("全範囲")').first.click(); await pg.wait_for_timeout(200)
        s=pg.locator('main button.step:has-text("模試")')
        if await s.count(): await s.first.click()
      await pg.wait_for_timeout(200)
      for q in range(25):
        h1=await pg.locator('h1').first.inner_text()
        if '結果' in h1: break
        await pg.locator('.exam-choice').nth(q%4).click(); await pg.wait_for_timeout(100)
        r=await pg.evaluate(CHK)
        if r['sw']>390 or r['o']: bad.append((tag,q,r))
      print(tag,await pg.locator('h1').first.inner_text())
      await pg.screenshot(path=f'/tmp/E_{tag}_end.png',full_page=True)
    print('bad',bad,'errs',errs); await b.close()
asyncio.run(main())
