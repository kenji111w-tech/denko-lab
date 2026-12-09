// 故障診断：どの故障も、お手本の測り方で本当にそう見えるかを確かめる（node tests/test_diag.mjs）
import { diagFor, FAULTS, SYMPTOMS } from '../js/gen.js';
import { solve, penLit, volts, check } from '../js/sim.js';
let bad = 0, n = 0;
const fail = (m) => { bad++; if (bad < 15) console.log('NG', m); };
for (const f of FAULTS) for (let k = 0; k < 200; k++) {
  const p = diagFor(f); n++;
  if (!p.causes.includes(f)) fail(f + ' causes');
  const st = (o) => Object.assign(Object.fromEntries(p.parts.filter(q => q.on != null || q.type === 'switch' || q.type === 'brk' || q.type === 'sw3').map(q => [q.id, !!q.on])), o);
  const on = { s1: true }, r = solve(p.parts, p.wires, st(on)), roff = solve(p.parts, p.wires, st({ s1: false }));
  const lampOk = r.lit.R1 || roff.lit.R1;
  const outOk = p.parts.some(q => q.id === 'O1') ? r.lit.O1 : true;
  const B = p.parts.find(q => q.type === 'brk');
  switch (f) {
    case 'bulb': if (lampOk || volts(r, 'R1.W', 'R1.C') !== 100 || !outOk) fail('bulb'); break;
    case 'black': if (lampOk || penLit(r, 's1.a') || !penLit(r, 'B1.Lo') || !outOk) fail('black'); break;
    case 'ret': if (lampOk || !penLit(r, 's1.b') || penLit(r, 'R1.C')) fail('ret'); break;
    case 'white': if (lampOk || !penLit(r, 'R1.W')) fail('white'); break;
    case 'sw': if (lampOk || volts(r, 's1.a', 's1.b') !== 100) fail('sw'); break;
    case 'jb': { const w = p.wires.find(x => x.broken); const j = w.a.startsWith('J.') ? w.a : w.b; if (lampOk || !penLit(r, j) || penLit(r, 'R1.C') || !outOk) fail('jb'); break; }
    case 'outK': if (outOk || !lampOk || penLit(r, 'O1.L')) fail('outK'); break;
    case 'outW': if (outOk || !lampOk || !penLit(r, 'O1.W')) fail('outW'); break;
    case 'trip': if (lampOk || outOk || !B.trip) fail('trip'); break;
    case 'swWhite': if (!lampOk || !penLit(roff, 'R1.C') || roff.lit.R1) fail('swWhite'); break;
    case 'sw3': if (check(p.parts, p.wires, { R1: 'x:s1,s2' }, false).ok) fail('sw3 works'); break;
  }
}
// 🔍：どの症状にも、ことばとお手本の手順がある
SYMPTOMS.forEach(s => { if (!s.words.length || !s.guide.length || !s.faults.length) fail('sym ' + s.id); });
console.log(n, 'diag scenarios,', bad, 'bad'); process.exit(bad ? 1 : 0);
