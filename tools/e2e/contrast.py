# 文字と背景の色の見やすさ（コントラスト比。ふつう4.5以上・大きい太字3以上）を調べる。python3 tools/e2e/contrast.py PORT '["__dbg.map()", ...]'（絵の中の文字と、背景が画像のものはのぞく）
import asyncio, sys, json, collections
from playwright.async_api import async_playwright
JS = r"""()=>{
 const P=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const a=m[1].split(',').map(x=>parseFloat(x));return {r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}};
 const L=c=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b)};
 const bgOf=e=>{let col={r:255,g:255,b:255,a:0};const stack=[];for(let x=e;x;x=x.parentElement){const cs=getComputedStyle(x);if(cs.backgroundImage&&cs.backgroundImage!=='none')return null;const c=P(cs.backgroundColor);if(c&&c.a>0){stack.push(c);if(c.a>=1)break;}}
   let r={r:255,g:255,b:255};for(let i=stack.length-1;i>=0;i--){const c=stack[i];r={r:c.r*c.a+r.r*(1-c.a),g:c.g*c.a+r.g*(1-c.a),b:c.b*c.a+r.b*(1-c.a)};}return r;};
 const out=[];
 for(const e of document.querySelectorAll('#app *')){
  if(e.closest('svg'))continue;
  const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own)continue;
  const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;
  const cs=getComputedStyle(e);if(cs.visibility==='hidden'||parseFloat(cs.opacity)<0.5)continue;
  const fg=P(cs.color),bg=bgOf(e);if(!fg||!bg)continue;
  const l1=L(fg),l2=L(bg),cr=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
  const size=parseFloat(cs.fontSize),bold=parseInt(cs.fontWeight)>=700;const large=size>=24||(bold&&size>=18.66);
  const need=large?3:4.5; const dis=e.closest('button:disabled,[disabled]');
  if(cr<need&&!dis)out.push({cls:(e.className&&e.className.baseVal===undefined?e.className:'')||e.tagName,txt:[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim().slice(0,16),cr:Math.round(cr*100)/100,fg:cs.color,bg:`rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`,need});
 }return out;}"""
async def main(port, screens):
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844})
    await pg.goto(f'http://127.0.0.1:{port}/'); await pg.wait_for_timeout(600)
    agg=collections.OrderedDict()
    for s in screens:
      await pg.evaluate(s); await pg.wait_for_timeout(250)
      for o in await pg.evaluate(JS):
        k=(o['cls'],o['fg'],o['bg']); agg.setdefault(k,[o,[]])[1].append(s)
    print('screens',len(screens),'issues',len(agg))
    for k,(o,ss) in agg.items(): print(o['cr'],'<',o['need'],o['cls'],'|',o['txt'],'|',o['fg'],'on',o['bg'],'|',len(ss),'画面 e.g.',ss[0])
    await b.close()
port=sys.argv[1]; screens=json.loads(sys.argv[2])
asyncio.run(main(port,screens))
