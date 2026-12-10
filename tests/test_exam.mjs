// 試験練習の問題：選択肢が4つでちがうこと、正解を問題文の数字から別に計算して一致すること（node tests/test_exam.mjs）
import { THEORY, ZU, INSPECT } from '../js/exam.js';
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
// リングスリーブ：表（ホーザン P-737）を別に書いた判定と照らし合わせる
const sleeveOf = (a, b) => { // a=1.6の本数, b=2.0の本数
  if (a === 2 && b === 0) return '小・○';
  if ((b === 0 && a >= 3 && a <= 4) || (a === 0 && b === 2) || (b === 1 && a >= 1 && a <= 2)) return '小・小';
  if ((b === 0 && a >= 5 && a <= 6) || (a === 0 && b >= 3 && b <= 4) || (b === 1 && a >= 3 && a <= 5) || (b === 2 && a >= 1 && a <= 3) || (b === 3 && a === 1)) return '中・中';
  return null; };
for (let k = 0; k < 3000; k++) {
  const p = ZU.sleeve(); n++;
  const a = +(p.text.match(/1\.6 mm (\d)本/) || [0, 0])[1], b = +(p.text.match(/2\.0 mm (\d)本/) || [0, 0])[1];
  if (sleeveOf(a, b) !== p.choices[p.answer]) fail('sleeve ' + sleeveOf(a, b), p);
  const c = ZU.connector(); n++;
  if (c.choices[c.answer] !== c.text.match(/電線 (\d) 本/)[1] + '本用') fail('connector', c);
}
for (let k = 0; k < 2000; k++) {
  const a = INSPECT.insul(); n++; const want = a.text.includes('400V') ? '0.4 MΩ' : a.text.includes('三相3線式 200V') ? '0.2 MΩ' : '0.1 MΩ';
  if (a.choices[a.answer] !== want) fail('insul', a);
  const e = INSPECT.earth(); n++; if (e.choices[e.answer] !== (e.text.includes('0.5 秒以内') && !e.text.includes('施設していない') ? '500 Ω' : '100 Ω')) fail('earth', e);
  const m = INSPECT.meter(); n++; if (new Set(m.choices).size !== 4) fail('meter', m);
}
console.log(n, 'exam questions,', bad, 'bad'); process.exit(bad ? 1 : 0);
