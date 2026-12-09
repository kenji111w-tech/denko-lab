// でたらめな配線で、計算がこわれないか・電流の出入りが合うかを確かめる（node tests/test_fuzz.mjs）
import { solve, check, PARTS, tid } from '../js/sim.js';
import { CHAPTERS } from '../js/gen.js';
let bad = 0, n = 0;
for (const C of CHAPTERS) for (const name of Object.keys(C.gens)) for (let k = 0; k < 200; k++) {
  const p = C.gens[name](); if (!p.parts.length) continue;
  const terms = p.parts.flatMap(q => PARTS[q.type].terms.map(t => tid(q.id, t)));
  const wires = [];
  const m = 1 + (Math.random() * (C.no === 5 ? 9 : 7) | 0);
  for (let i = 0; i < m; i++) { const a = terms[Math.random() * terms.length | 0], b = terms[Math.random() * terms.length | 0]; wires.push({ id: 'x' + i, a, b, color: ['k', 'w', 'r'][i % 3] }); }
  const sw = {}; p.parts.forEach(q => { if (PARTS[q.type].sw) sw[q.id] = Math.random() < 0.5; });
  n++;
  try {
    const r = solve(p.parts, wires, sw);
    for (const v of Object.values(r.I)) if (!Number.isFinite(v)) throw new Error('I not finite');
    for (const v of Object.values(r.wireI)) if (!Number.isFinite(v)) throw new Error('wireI not finite');
    // 電源から出る電流と、もどる電流が等しい
    const src = p.parts.find(q => PARTS[q.type].src), [tp, tn] = PARTS[src.type].terms.map(t => tid(src.id, t));
    let out = 0, inn = 0;
    wires.forEach(w => { const I = r.wireI[w.id]; if (w.a === tp) out += I; if (w.b === tp) out -= I; if (w.b === tn) inn += I; if (w.a === tn) inn -= I; });
    if (!r.short && !p.parts.some(q => q.type === 'brk') && Math.abs(out - r.srcOut) > 1e-6) throw new Error('srcOut');
    if (!r.short) { out = r.srcOut; inn = r.srcIn; }
    if (!r.short && Math.abs(out - inn) > 1e-6) throw new Error('KCL ' + out + ' ' + inn);
    // 器具に電流があるなら、その両端の電位がちがう
    check(p.parts, wires, p.goal, p.rules, { box: p.box });
    // 3路：check の「切りかえ」判定と、4通りを直接調べた結果が同じ
    if (C.no === 5) {
      const L = (a, b) => solve(p.parts, wires, { s1: a, s2: b }), cs = [[false, false], [false, true], [true, false], [true, true]];
      const anyShort = cs.some(([a, b]) => L(a, b).short), lit = (a, b) => !!L(a, b).lit.R1;
      const tog = !anyShort && cs.some(([a, b]) => lit(a, b)) && cs.every(([a, b]) => lit(a, b) !== lit(!a, b) && lit(a, b) !== lit(a, !b));
      if (tog !== check(p.parts, wires, { R1: 'x:s1,s2' }, false).ok) throw new Error('toggle mismatch');
    }
    if (p.room === 'stairs') {
      const B = p.parts.find(q => q.type === 'brk').id, w2 = p.wires.concat(wires.slice(0, 5));
      const L = (b, a, c) => solve(p.parts, w2, { [B]: b, s1: a, s2: c }), cs = [[false, false], [false, true], [true, false], [true, true]];
      const anyShort = [true, false].some(b => cs.some(([a, c]) => L(b, a, c).short)), lit = (b, a, c) => !!L(b, a, c).lit.R1;
      const tog = !anyShort && cs.some(([a, c]) => lit(true, a, c)) && cs.every(([a, c]) => !lit(false, a, c) && lit(true, a, c) !== lit(true, !a, c) && lit(true, a, c) !== lit(true, a, !c));
      if (tog !== check(p.parts, w2, { R1: B + '&&x:s1,s2' }, false).ok) throw new Error('gated toggle mismatch');
      const sol = p.wires.concat(p.solution);
      if (!check(p.parts, sol, p.goal, true, { box: true }).ok) throw new Error('stairs solution');
    }
  } catch (e) { bad++; if (bad < 5) console.log('NG', e.message, JSON.stringify(wires)); }
}
console.log(n, 'random wirings,', bad, 'bad'); process.exit(bad ? 1 : 0);
