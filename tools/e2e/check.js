()=>{const W=innerWidth;const out=[];const bad=/undefined|NaN|\[object|null(?![a-z])/;
 if(document.documentElement.scrollWidth>W) out.push('scrollW '+document.documentElement.scrollWidth);
 for(const e of document.querySelectorAll('#app *')){const r=e.getBoundingClientRect(); if(r.width&&r.right>W+1&&!e.closest('svg')) {out.push('over '+e.tagName+'.'+e.className+' '+Math.round(r.right)+' '+(e.textContent||'').slice(0,20)); break;}}
 const t=document.getElementById('app').innerText; const m=t.match(bad); if(m) out.push('text '+t.slice(Math.max(0,m.index-30),m.index+20));
 return out;}