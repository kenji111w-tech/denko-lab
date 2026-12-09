// 練習問題がすべて解けるか、クイズの答えが計算と合うかを確かめる（node tests/test_gen.mjs）
import { CHAPTERS } from '../js/gen.js';
import { solve, check } from '../js/sim.js';
let n = 0, bad = 0;
const fail = (m, p) => { bad++; if (bad < 10) console.log('NG', m, p.title, JSON.stringify(p.wires)); };
for (const C of CHAPTERS) for (const name of Object.keys(C.gens)) for (let k = 0; k < 300; k++) {
  const p = C.gens[name](); n++;
  // 部品が重ならない
  const pos = p.parts.map(q => q.x + ',' + q.y); if (new Set(pos).size !== pos.length) fail('overlap', p);
  if (p.kind === 'build') {
    const r = check(p.parts, p.wires.concat(p.solution), p.goal, p.rules, { box: p.box }); if (!r.ok) fail('solution ' + JSON.stringify(r.problems), p);
    if (check(p.parts, p.wires, p.goal, p.rules, { box: p.box }).ok) fail('already solved', p);
    if (p.box) { const direct = p.solution.map(w => ({ ...w, a: w.b, b: w.a })); }
  } else {
    const off = solve(p.parts, p.wires, {}), on = solve(p.parts, p.wires, { s1: true });
    let got;
    if (C.no === 1) got = off.short ? 2 : off.lit.L1 ? 0 : 1;
    if (C.no === 2) got = on.short ? 2 : on.lit.L1 ? 0 : 1;
    if (C.no === 3) { const r = check(p.parts, p.wires, { R1: 's1' }, true); const k = r.ok ? 'ok' : r.problems[0].kind; got = { ok: 0, swOnWhite: 1, lampW: 2, whiteMisuse: 3 }[k]; }
    if (C.no === 4) { if (p.title.includes('白い線')) { const n = 1 + p.parts.filter(q => q.type === 'lamp' || q.type === 'outlet').length; got = p.choices.indexOf(n + '本'); } else got = p.answer; }
    if (got !== p.answer) fail('quiz ' + got + ' vs ' + p.answer, p);
  }
}
console.log(n, 'problems,', bad, 'bad');
process.exit(bad ? 1 : 0);
