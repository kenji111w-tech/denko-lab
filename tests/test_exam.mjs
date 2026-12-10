// 試験練習の問題：選択肢が4つでちがうこと、正解を問題文の数字から別に計算して一致すること（node tests/test_exam.mjs）
import { THEORY } from '../js/exam.js';
let n = 0, bad = 0;
const fail = (m, p) => { bad++; if (bad < 10) console.log('NG', m, p.text, p.choices, p.answer); };
const num = (s) => [...s.matchAll(/(\d+(?:\.\d+)?)/g)].map(m => +m[1]);
const val = (c) => { const m = c.match(/^1\/([\d.]+)/); return m ? 1 / +m[1] : parseFloat(c); };
for (const t of Object.keys(THEORY)) for (let k = 0; k < 3000; k++) {
  const p = THEORY[t](); n++;
  if (p.choices.length !== 4 || new Set(p.choices).size !== 4 || !(p.answer >= 0 && p.answer < 4)) { fail('choices', p); continue; }
  const x = num(p.text); let want;
  if (t === 'ohm') want = p.text.includes('流れる電流') ? x[1] / x[0] : p.text.includes('両端の電圧') ? x[0] * x[1] : x[0] / x[1];
  if (t === 'series') want = x[2] / (x[0] + x[1]);
  if (t === 'parallel') want = x[0] * x[1] / (x[0] + x[1]);
  if (t === 'mixed') want = x[0] + x[1] * x[2] / (x[1] + x[2]);
  if (t === 'power') want = p.text.includes('電圧を加えた') ? x[1] * x[1] / x[0] : x[1] * x[1] * x[0];
  if (t === 'energy') want = p.text.includes('kWh') || p.text.includes('時間使用') ? x[0] * x[1] / 1000 : x[0] * x[1] * 60;
  if (t === 'wire') { const L = x[0], d = p.text.includes('直径を 2 倍') ? 2 : p.text.includes('直径を 1/2') ? 0.5 : 1; want = L / (d * d); }
  if (Math.abs(val(p.choices[p.answer]) - want) > 0.011) fail(t + ' answer ' + want, p);
  // 正解以外に、同じ値の選択肢がない
  if (p.choices.filter(c => Math.abs(val(c) - want) < 0.011).length !== 1) fail(t + ' dup value', p);
}
console.log(n, 'exam questions,', bad, 'bad'); process.exit(bad ? 1 : 0);
