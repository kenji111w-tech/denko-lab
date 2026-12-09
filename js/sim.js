// 回路のしくみ（画面に関係しない計算だけ。node でもテストできる）
// 部品の端子どうしを線でつなぎ、電源の＋（家の電気では黒＝L）を1、−（白＝N）を0として、
// 各端子の電位を連立方程式で求める。器具（電球など）は抵抗1、線・入ったスイッチは抵抗とても小さい。

export const PARTS = {
  battery: { terms: ['p', 'n'], src: true, label: '乾電池' },
  bulb: { terms: ['a', 'b'], load: true, label: '豆電球' },
  switch: { terms: ['a', 'b'], sw: true, label: 'スイッチ' },
  sw3: { terms: ['c', 't1', 't3'], sw: true, label: '3路スイッチ' },
  brk: { terms: ['Lo', 'No'], sw: true, brk: true, label: 'ブレーカー' },
  ac: { terms: ['L', 'N'], src: true, label: '家の電源 100V' },
  lamp: { terms: ['W', 'C'], load: true, label: '電灯' },
  outlet: { terms: ['W', 'L'], load: true, label: 'コンセント' },
  jb: { terms: ['j1', 'j2', 'j3', 'j4', 'j5', 'j6'], label: 'ジョイントボックス' }
};
const G_WIRE = 1000, G_LOAD = 1;
const srcTerms = t => t === 'battery' ? ['p', 'n'] : ['L', 'N'];

export const tid = (pid, t) => pid + '.' + t;
// スイッチがつないでいる端子の組（切っているときは空）
// 3路スイッチ：「切」の向き（on=false）は 0–1、「入」の向き（on=true）は 0–3 がつながる
// ブレーカー（2極）：分電盤の中で電源につながっていて、入のとき黒（L）と白（N）の両方を出口へつなぐ
// 戻り値は端子名（'部品.端子'）の組
export function swLinks(p, on, parts) {
  const T = (t) => tid(p.id, t);
  if (p.type === 'sw3') return [on ? [T('c'), T('t3')] : [T('c'), T('t1')]];
  if (p.type === 'brk') { const src = parts.find(q => PARTS[q.type].src); return on && src ? [[tid(src.id, 'L'), T('Lo')], [tid(src.id, 'N'), T('No')]] : []; }
  if (p.broken) return []; // こわれたスイッチ（入れてもつながらない）
  return on ? [[T('a'), T('b')]] : [];
}

// parts: [{id,type,on}], wires: [{id,a,b,color,broken}]
// 戻り値：{ short, V: {端子: 電位 or null}, I: {部品id: 電流}, wireI: {線id: 電流（a→b が正）}, lit: {部品id: true/false} }
export function solve(parts, wires, swState) {
  const src = parts.find(p => PARTS[p.type].src);
  const nodes = [];
  parts.forEach(p => PARTS[p.type].terms.forEach(t => nodes.push(tid(p.id, t))));
  const idx = Object.fromEntries(nodes.map((n, i) => [n, i]));
  const edges = []; // [i, j, g, kind, id]
  wires.forEach(w => { if (!w.broken && idx[w.a] != null && idx[w.b] != null && w.a !== w.b) edges.push([idx[w.a], idx[w.b], G_WIRE, 'w', w.id]); });
  parts.forEach(p => {
    const d = PARTS[p.type];
    const on = swState ? !!swState[p.id] : !!p.on;
    if (d.sw) swLinks(p, on, parts).forEach(pr => edges.push([idx[pr[0]], idx[pr[1]], G_WIRE, 's', p.id]));
    if (d.load && !p.dead) edges.push([idx[tid(p.id, d.terms[0])], idx[tid(p.id, d.terms[1])], G_LOAD, 'l', p.id]);
  });
  const res = { short: false, V: {}, I: {}, wireI: {}, lit: {} };
  nodes.forEach(n => res.V[n] = null);
  parts.forEach(p => { if (PARTS[p.type].load) { res.I[p.id] = 0; res.lit[p.id] = false; } });
  wires.forEach(w => res.wireI[w.id] = 0);
  if (!src) return res;
  const [tp, tn] = srcTerms(src.type).map(t => idx[tid(src.id, t)]);
  // ショート：線とスイッチだけで＋と−がつながる
  const par = nodes.map((_, i) => i), f = i => par[i] === i ? i : (par[i] = f(par[i]));
  edges.forEach(([i, j, g]) => { if (g === G_WIRE) par[f(i)] = f(j); });
  if (f(tp) === f(tn)) { res.short = true; return res; }
  // 電源につながっている端子だけを解く
  const adj = nodes.map(() => []);
  edges.forEach(([i, j]) => { adj[i].push(j); adj[j].push(i); });
  const reach = new Set([tp, tn]), st = [tp, tn];
  while (st.length) { const u = st.pop(); adj[u].forEach(v => { if (!reach.has(v)) { reach.add(v); st.push(v); } }); }
  const unk = [...reach].filter(i => i !== tp && i !== tn);
  const ui = new Map(unk.map((n, k) => [n, k]));
  const n = unk.length, A = Array.from({ length: n }, () => new Float64Array(n + 1));
  const fixed = { [tp]: 1, [tn]: 0 };
  edges.forEach(([i, j, g]) => {
    if (!reach.has(i) || !reach.has(j)) return;
    [[i, j], [j, i]].forEach(([a, b]) => {
      if (!ui.has(a)) return;
      const r = ui.get(a);
      A[r][r] += g;
      if (ui.has(b)) A[r][ui.get(b)] -= g; else A[r][n] += g * fixed[b];
    });
  });
  // ガウスの消去法（部分ピボット）
  for (let c = 0; c < n; c++) {
    let pv = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[pv][c])) pv = r;
    if (Math.abs(A[pv][c]) < 1e-12) continue;
    [A[c], A[pv]] = [A[pv], A[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; if (k) for (let q = c; q <= n; q++) A[r][q] -= k * A[c][q]; }
  }
  const Vi = new Array(nodes.length).fill(null);
  Vi[tp] = 1; Vi[tn] = 0;
  unk.forEach((nd, k) => { Vi[nd] = Math.abs(A[k][k]) < 1e-12 ? null : A[k][n] / A[k][k]; });
  nodes.forEach((nd, i) => res.V[nd] = Vi[i]);
  res.srcOut = 0; res.srcIn = 0; // 電源の＋から出る電流と、−にもどる電流（確かめ用）
  edges.forEach(([i, j, g, kind, id]) => {
    if (Vi[i] == null || Vi[j] == null) return;
    const cur = (Vi[i] - Vi[j]) * g;
    if (i === tp) res.srcOut += cur; if (j === tp) res.srcOut -= cur; if (j === tn) res.srcIn += cur; if (i === tn) res.srcIn -= cur;
    if (kind === 'l') { res.I[id] = Math.abs(cur); res.lit[id] = Math.abs(cur) > 0.02; }
    if (kind === 'w') { const w = wires.find(x => x.id === id); res.wireI[id] = w.a === nodes[i] ? cur : -cur; }
  });
  return res;
}

// スイッチの入切の組み合わせを全部作る
export function switchCombos(parts) {
  const sws = parts.filter(p => PARTS[p.type].sw).map(p => p.id);
  const out = [];
  for (let m = 0; m < (1 << sws.length); m++) { const s = {}; sws.forEach((id, k) => s[id] = !!(m >> k & 1)); out.push(s); }
  return out;
}

// 線だけでつながっている端子のまとまり（スイッチは全部「切」、ブレーカーは「入」とみなす）
export function staticGroups(parts, wires) {
  const nodes = [];
  parts.forEach(p => PARTS[p.type].terms.forEach(t => nodes.push(tid(p.id, t))));
  const par = Object.fromEntries(nodes.map(n => [n, n]));
  const f = x => par[x] === x ? x : (par[x] = f(par[x]));
  wires.forEach(w => { if (par[w.a] && par[w.b]) par[f(w.a)] = f(w.b); });
  parts.forEach(p => { if (p.type === 'brk') swLinks(p, true, parts).forEach(([a, b]) => { par[f(a)] = f(b); }); });
  return f;
}

// 答え合わせ。goal：{部品id: 式}（式は 's1&&s2' のようにスイッチidを使う。'1' はいつも）
// rules：true なら家の電気の決まりも確かめる
// 戻り値：{ ok, problems: [{kind, msg, why, bad: {wires:[], parts:[]}}] }
export function check(parts, wires, goal, rules, opt = {}) {
  const problems = [];
  const combos = switchCombos(parts);
  // ショート
  for (const s of combos) {
    const r = solve(parts, wires, s);
    if (r.short) {
      problems.push({ kind: 'short', bad: { wires: shortPath(parts, wires, s), parts: [] }, sw: s });
      return { ok: false, problems };
    }
  }
  // 目標どおりに点くか（'x:s1,s2' は「s1 と s2 のどちらを切りかえても、点く・消えるが入れかわる」）
  const lit = combos.map(s => solve(parts, wires, s).lit);
  const key = s => Object.keys(s).map(k => s[k] ? 1 : 0).join('');
  const at = Object.fromEntries(combos.map((s, i) => [key(s), i]));
  for (let ci = 0; ci < combos.length; ci++) {
    const s = combos[ci], r = lit[ci];
    for (const [pid, expr] of Object.entries(goal)) {
      if (expr.includes('x:')) {
        // 'B1&&x:s1,s2'：B1 が入のときだけ、s1・s2 で切りかえ。B1 が切なら消えている
        const terms = expr.split('&&'), T = terms.find(t => t.startsWith('x:')).slice(2).split(','), gates = terms.filter(t => !t.startsWith('x:'));
        const gOn = (x) => gates.every(g => x[g]);
        // どの向きにしても点かないなら「点かない」と伝える
        if (!combos.some((x, i) => gOn(x) && lit[i][pid])) { problems.push({ kind: 'notlit', pid, sw: Object.fromEntries(gates.map(g => [g, true])), bad: { wires: [], parts: [pid] } }); return { ok: false, problems }; }
        if (!gOn(s)) {
          if (r[pid]) { problems.push({ kind: 'stilllit', pid, sw: s, bad: { wires: [], parts: [pid] } }); return { ok: false, problems }; }
          continue;
        }
        for (const k of Object.keys(s)) {
          if (gates.includes(k)) continue;
          const t = Object.assign({}, s, { [k]: !s[k] }), changed = lit[at[key(t)]][pid] !== r[pid];
          if (changed !== T.includes(k)) { problems.push({ kind: changed ? 'notmine' : 'notoggle', pid, sw: s, swk: k, bad: { wires: [], parts: [pid] } }); return { ok: false, problems }; }
        }
        continue;
      }
      const want = evalExpr(expr, s), got = r[pid];
      if (want !== got) { problems.push({ kind: want ? 'notlit' : 'stilllit', pid, sw: s, bad: { wires: [], parts: [pid] } }); return { ok: false, problems }; }
    }
  }
  if (rules) ruleCheck(parts, wires, problems, goal);
  // ジョイントボックスを通すこと（第4章から）：器具どうしを直接つながない
  if (!problems.length && opt.box) {
    const jb = parts.find(p => p.type === 'jb');
    const direct = wires.filter(w => !w.fixed && !w.a.startsWith(jb.id + '.') && !w.b.startsWith(jb.id + '.'));
    if (direct.length) problems.push({ kind: 'direct', bad: { wires: direct.map(w => w.id), parts: [] } });
  }
  return { ok: problems.length === 0, problems };
}

// 式は 's1'、's1&&s2'、's1||s2'、'1' だけ（安全のため eval は使わない）
export function evalExpr(expr, s) {
  if (expr === '1') return true;
  if (expr.includes('x:')) return expr.split('&&').every(t => t.startsWith('x:') ? t.slice(2).split(',').reduce((v, id) => v !== !!s[id.trim()], false) : !!s[t.trim()]);
  return expr.split('||').some(term => term.split('&&').every(id => !!s[id.trim()]));
}

// ショートしている道すじの線（線だけで＋から−へ行く道）
export function shortPath(parts, wires, s) {
  const src = parts.find(p => PARTS[p.type].src);
  const [a, b] = srcTerms(src.type).map(t => tid(src.id, t));
  const adj = {};
  const add = (x, y, id) => { (adj[x] = adj[x] || []).push([y, id]); (adj[y] = adj[y] || []).push([x, id]); };
  wires.forEach(w => { if (!w.broken) add(w.a, w.b, w.id); });
  parts.forEach(p => { if (PARTS[p.type].sw) swLinks(p, !!s[p.id], parts).forEach(pr => add(pr[0], pr[1], 'sw:' + p.id)); });
  const prev = { [a]: null }, q = [a];
  while (q.length) { const u = q.shift(); if (u === b) break; (adj[u] || []).forEach(([v, id]) => { if (!(v in prev)) { prev[v] = [u, id]; q.push(v); } }); }
  const out = []; let u = b;
  while (prev[u]) { if (prev[u][1] && !prev[u][1].startsWith('sw:')) out.push(prev[u][1]); u = prev[u][0]; }
  return out;
}

// 家の電気の決まり（第3章から）
function ruleCheck(parts, wires, problems, goal) {
  const src = parts.find(p => p.type === 'ac'); if (!src) return;
  const f = staticGroups(parts, wires);
  const L = f(tid(src.id, 'L')), N = f(tid(src.id, 'N'));
  const inG = (g) => wires.filter(w => f(w.a) === g);
  // 1. スイッチを切っても電灯に電気が来ている（スイッチが白の側に入っている）
  parts.filter(p => p.type === 'lamp' && goal[p.id] && goal[p.id] !== '1').forEach(p => {
    if (f(tid(p.id, 'C')) === L || f(tid(p.id, 'W')) === L)
      problems.push({ kind: 'swOnWhite', pid: p.id, bad: { wires: inG(L).map(w => w.id), parts: parts.filter(q => PARTS[q.type].sw && !PARTS[q.type].brk).map(q => q.id) } });
  });
  // 2. 受金側（W）・コンセントのWには白の線（接地側）を直接
  parts.filter(p => p.type === 'lamp' || p.type === 'outlet').forEach(p => {
    const g = f(tid(p.id, 'W'));
    if (g !== N && !problems.some(x => x.kind === 'swOnWhite' && x.pid === p.id))
      problems.push({ kind: p.type === 'lamp' ? 'lampW' : 'outletW', pid: p.id, bad: { wires: wires.filter(w => w.a === tid(p.id, 'W') || w.b === tid(p.id, 'W')).map(w => w.id), parts: [p.id] } });
  });
  if (problems.length) return;
  // 3. 色：接地側（白の側）は白、白は接地側だけ、電源から出る黒の側は黒
  const badW = wires.filter(w => (f(w.a) === N) !== (w.color === 'w'));
  if (badW.length) { problems.push({ kind: badW.some(w => w.color === 'w') ? 'whiteMisuse' : 'needWhite', bad: { wires: badW.map(w => w.id), parts: [] } }); return; }
  const badK = wires.filter(w => f(w.a) === L && w.color !== 'k');
  if (badK.length) problems.push({ kind: 'needBlack', bad: { wires: badK.map(w => w.id), parts: [] } });
}

// ショートしたとき、どのブレーカーが落ちるか（切ればショートが消えるブレーカー。なければ null）
export function tripBreaker(parts, wires, s) {
  for (const p of parts) {
    if (p.type !== 'brk' || !s[p.id]) continue;
    if (!solve(parts, wires, Object.assign({}, s, { [p.id]: false })).short) return p.id;
  }
  return null;
}

// 導通（電源を切って測る）：線と入っているスイッチだけでつながる → 'wire'、器具を通ればつながる → 'load'、つながらない → 'none'
export function continuity(parts, wires, s, a, b) {
  const par = {}, f = x => (par[x] ??= x) === x ? x : (par[x] = f(par[x]));
  const join = (x, y) => { par[f(x)] = f(y); };
  wires.forEach(w => { if (!w.broken) join(w.a, w.b); });
  parts.forEach(p => { if (PARTS[p.type].sw && p.type !== 'brk') swLinks(p, !!s[p.id], parts).forEach(([x, y]) => join(x, y)); });
  if (f(a) === f(b)) return 'wire';
  parts.forEach(p => { const d = PARTS[p.type]; if (d.load && !p.dead) join(tid(p.id, d.terms[0]), tid(p.id, d.terms[1])); });
  return f(a) === f(b) ? 'load' : 'none';
}
// 検電器：大地（白＝接地側）との間に電圧があれば光る
export const penLit = (r, t) => !r.short && r.V[t] != null && r.V[t] > 0.5;
// テスターの電圧（100Vの家の電気）。どちらかの端子が浮いていれば0V
export const volts = (r, a, b) => (r.short || r.V[a] == null || r.V[b] == null) ? 0 : Math.round(Math.abs(r.V[a] - r.V[b]) * 100);
