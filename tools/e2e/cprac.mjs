// 章ごとの練習（gen.js の nextProblem）で、近く（3問以内）に同じ問題が出ないか。node tools/e2e/cprac.mjs
import { CHAPTERS, nextProblem, sig } from '../../js/gen.js';
const key = (p) => sig(p) + '|' + (p.text || '') + '|' + String(p.answer);
let ng = 0;
for (const C of CHAPTERS) {
  let last = null; const hist = []; let near = 0, same1 = 0; const kinds = new Set(); const N = 300;
  for (let i = 0; i < N; i++) {
    const p = nextProblem(C.no, i, last); const k = key(p); kinds.add(k);
    if (last && key(last) === k) same1++;
    if (hist.slice(-3).includes(k)) near++;
    hist.push(k); last = p;
  }
  if (same1) ng++;
  console.log(`第${C.no}章  ちがう問題 ${kinds.size}種  続けて同じ ${same1}  3問以内に同じ ${near}/${N}`);
}
console.log(ng ? 'NG' : 'OK');
