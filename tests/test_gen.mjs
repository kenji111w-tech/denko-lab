// 練習問題がすべて解けるか、クイズの答えが計算と合うかを確かめる（node tests/test_gen.mjs）
import { CHAPTERS, ROOMS } from '../js/gen.js';
import { solve, check, tripBreaker } from '../js/sim.js';
let n = 0, bad = 0;
// 3路の答えを、check と別のやり方で確かめる：4通り全部で、どちらを切りかえても点く・消えるが入れかわるか
const toggles = (parts, wires) => { const L = (a, b) => !!solve(parts, wires, { s1: a, s2: b }).lit.R1;
  return [[0, 0], [0, 1], [1, 0], [1, 1]].every(([a, b]) => L(!!a, !!b) !== L(!a, !!b) && L(!!a, !!b) !== L(!!a, !b)); };
const fail = (m, p) => { bad++; if (bad < 10) console.log('NG', m, p.title, JSON.stringify(p.wires)); };
for (const C of CHAPTERS) for (const name of Object.keys(C.gens)) for (let k = 0; k < 300; k++) {
  const p = C.gens[name](); n++; if (p.kind === 'diag') continue;
  // 部品が重ならない
  const pos = p.parts.map(q => q.x + ',' + q.y); if (new Set(pos).size !== pos.length) fail('overlap', p);
  if (p.kind === 'build') {
    const r = check(p.parts, p.wires.concat(p.solution), p.goal, p.rules, { box: p.box }); if (!r.ok) fail('solution ' + JSON.stringify(r.problems), p);
    if (check(p.parts, p.wires, p.goal, p.rules, { box: p.box }).ok) fail('already solved', p);
    if (C.no === 5 && !toggles(p.parts, p.wires.concat(p.solution))) fail('toggle(indep)', p);
  } else {
    const off = solve(p.parts, p.wires, {}), on = solve(p.parts, p.wires, { s1: true });
    let got;
    if (C.no === 1) got = off.short ? 2 : off.lit.L1 ? 0 : 1;
    if (C.no === 2) got = on.short ? 2 : on.lit.L1 ? 0 : 1;
    if (C.no === 3) { const r = check(p.parts, p.wires, { R1: 's1' }, true); const k = r.ok ? 'ok' : r.problems[0].kind; got = { ok: 0, swOnWhite: 1, lampW: 2, whiteMisuse: 3 }[k]; }
    if (C.no === 4) { if (p.title.includes('白い線')) { const n = 1 + p.parts.filter(q => q.type === 'lamp' || q.type === 'outlet').length; got = p.choices.indexOf(n + '本'); } else got = p.answer; }
    if (C.no === 8) {
      const on = Object.fromEntries(p.parts.filter(q => q.on != null).map(q => [q.id, !!q.on])), r = solve(p.parts, p.wires, on);
      if (p.title === '検電器は光る？') got = (r.V[p.marks[0].t] > 0.5) ? 0 : 1;
      else if (p.title === 'テスターは何V？') got = Math.abs(r.V[p.marks[0].t] - r.V[p.marks[1].t]) > 0.5 ? 0 : 1;
      else if (p.title === '切れている線はどれ？') { const k = p.wires.findIndex(w => w.broken), lampDead = !r.lit.R1; got = lampDead ? k : k - 3; if (r.lit.R1 === r.lit.O1) fail('symptom', p); }
      else got = p.answer;
    }
    if (C.no === 7) { const k = +p.text.match(/回路(\d)/)[1]; const names = Object.values(ROOMS).filter(r => r.circuit === k).map(r => r.name); got = p.choices.findIndex(c => names.every(n => c.includes(n)) && !Object.values(ROOMS).some(r => r.circuit !== k && c.includes(r.name))); }
    if (C.no === 6) {
      if (p.title === 'ブレーカーは落ちる？') { const w = [...p.text.matchAll(/(\d+)W/g)].reduce((a, m) => a + +m[1], 0); got = w / 100 > 20 ? 1 : 0; }
      else if (p.title === '何A流れる？') { const w = +p.text.match(/(\d+)W/)[1]; got = p.choices.indexOf(w / 100 + 'A'); }
      else if (p.title === 'どれが使える？') { const on = Object.fromEntries(p.parts.filter(q => q.on != null).map(q => [q.id, !!q.on])); const r = solve(p.parts, p.wires, on); got = r.lit.R1 && r.lit.O1 ? 2 : r.lit.R1 ? 0 : r.lit.O1 ? 1 : 3; }
      else if (p.title === 'ショートしたら？') { const on = { B1: true, B2: true, s1: true }; got = { B1: 0, B2: 1 }[tripBreaker(p.parts, p.wires, on)]; }
    }
    if (C.no === 5) {
      if (p.title === '今、電灯は？') { const on = Object.fromEntries(p.parts.filter(q => q.type === 'sw3').map(q => [q.id, !!q.on])); got = solve(p.parts, p.wires, on).lit.R1 ? 0 : 1; }
      else if (p.title === 'この配線は働く？') got = toggles(p.parts, p.wires) ? 0 : 1;
      else got = p.text.includes('「0」') ? 0 : 1;
    }
    if (got !== p.answer) fail('quiz ' + got + ' vs ' + p.answer, p);
  }
}
console.log(n, 'problems,', bad, 'bad');
process.exit(bad ? 1 : 0);
