# 症状さがし（危ないサインの案内・症状で練習）・苦手の復習・家一軒を配線するを文字「大きい」390×844で開き、横はみ出し・エラーを見る
import asyncio
from playwright.async_api import async_playwright
CHK="""()=>{const o=[];document.querySelectorAll('main *, .overlay *').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.right>391||b.left<-1))o.push((e.className.baseVal??e.className)+':'+Math.round(b.right))});return {sw:document.documentElement.scrollWidth,o:o.slice(0,3)}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8770/')
    await pg.evaluate("localStorage.setItem('denko-lab-v1',JSON.stringify({big:true,chap:Object.fromEntries([...Array(9)].map((_,i)=>[i+1,{solved:5,lesson:true,passed:true}])),road:{solved:3,best:{},rec:{ohm:[0,0,1],series:[0,1]}}}))")
    await pg.goto('http://127.0.0.1:8770/'); await pg.wait_for_timeout(400)
    bad=[]
    async def chk(t):
      r=await pg.evaluate(CHK)
      if r['sw']>390 or r['o']: bad.append((t,r))
    await pg.click('text=🔍 症状からさがす'); await pg.wait_for_timeout(200); await chk('search')
    for q in ['電灯 つかない','焦げたにおい','ブレーカー 落ちた','zzz','電気代が高い','インターホンが鳴らない','延長コードが溶けた','部屋の電気が全部消えた']:
      await pg.locator('main input').fill(q); await pg.wait_for_timeout(200); await chk('s'+q)
      if q=='焦げたにおい': await pg.screenshot(path='/tmp/F_danger.png',full_page=True)
    await pg.locator('main input').fill('電灯 つかない'); await pg.wait_for_timeout(200)
    await pg.locator('text=この症状で練習する').first.click(); await pg.wait_for_timeout(300); await chk('symprac')
    await pg.screenshot(path='/tmp/F_sym.png',full_page=True)
    await pg.evaluate('__dbg.reviewScreen()'); await pg.wait_for_timeout(200); await chk('review'); await pg.screenshot(path='/tmp/F_rev.png',full_page=True)
    await pg.evaluate('__dbg.chapter(7)'); await pg.wait_for_timeout(200)
    hb=pg.locator('main button:has-text("家一軒")')
    print('house btn',await hb.count())
    if await hb.count():
      await hb.first.click(); await pg.wait_for_timeout(400); await chk('house'); await pg.screenshot(path='/tmp/F_house.png',full_page=True)
    print('bad',bad,'errs',errs); await b.close()
asyncio.run(main())
