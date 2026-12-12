# 「もどる」の総点検：最初の画面から2〜3段ボタンをたどり、もどるを押し続けて最初の画面まで戻れるか、エラーがないかを見る
import asyncio,sys,json
from playwright.async_api import async_playwright
URL=sys.argv[1]; TITLE=sys.argv[2]; DEPTH=int(sys.argv[3]) if len(sys.argv)>3 else 3; START=sys.argv[4] if len(sys.argv)>4 else ''
SEL='main button:not(.back):not([disabled]), .title button, .chapters button'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto(URL); await pg.wait_for_timeout(600)
    # すべての章を開いた状態にする（鍵のかかった章もたどれるように）
    async def h1(): return (await pg.locator('h1').first.inner_text()).strip()
    async def btns():
      return await pg.evaluate("""s=>[...document.querySelectorAll(s)].filter(b=>b.offsetParent&&!b.closest('.overlay')&&!/文字の大きさ|やめる|リセット|消す/.test(b.innerText)).map(b=>b.innerText.trim().slice(0,30))""",SEL)
    async def press(i):
      await pg.evaluate("""([s,i])=>[...document.querySelectorAll(s)].filter(b=>b.offsetParent&&!b.closest('.overlay')&&!/文字の大きさ|やめる|リセット|消す/.test(b.innerText))[i].click()""",[SEL,i]); await pg.wait_for_timeout(120)
    async def home():
      await pg.evaluate("document.querySelectorAll('.overlay').forEach(o=>o.remove())")
      await pg.goto(URL); await pg.wait_for_timeout(300)
      if START: await pg.evaluate(START); await pg.wait_for_timeout(150)
    bad=[]; n=0; seen=set()
    async def walk(path):
      nonlocal n
      await home()
      trail=[]
      for i in path:
        bs=await btns()
        if i>=len(bs): return None
        await press(i); trail.append(await h1())
      key=tuple(trail)
      if key in seen: return await btns()
      seen.add(key)
      # もどるを押し続ける
      e0=len(errs); hist=[await h1()]
      for _ in range(8):
        await pg.evaluate("document.querySelectorAll('.overlay').forEach(o=>o.remove())")
        bk=pg.locator('header button.back')
        if not await bk.count(): break
        await bk.first.click(); await pg.wait_for_timeout(120); hist.append(await h1())
        if hist[-1]==TITLE: break
      n+=1
      if len(errs)>e0 or hist[-1]!=TITLE: bad.append({'path':path,'trail':trail,'back':hist,'err':errs[e0:]})
      # 調べ直し：path の画面のボタン
      await home()
      for i in path: await press(i)
      return await btns()
    async def rec(path,d):
      bs=await walk(path) if path else (await home() or await btns())
      if bs is None or d==0: return
      for i in range(min(len(bs),25)): await rec(path+[i],d-1)
    await rec([],DEPTH)
    print(json.dumps({'checked':n,'bad':bad[:15],'nbad':len(bad),'errs':list(set(errs))[:5]},ensure_ascii=False,indent=1))
    await b.close()
asyncio.run(main())
