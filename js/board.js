// 盤面（配線する所）の表示と操作
import { PARTS, solve, tid, shortPath, tripBreaker } from './sim.js?v=2026.12.11-52';

const NS = 'http://www.w3.org/2000/svg';
const VW = 360;
// 部品ごとの端子の位置（部品の中心からのずれ）
const TPOS = {
  battery: { n: [-58, 0], p: [58, 0] },
  bulb: { a: [-16, 40], b: [16, 40] },
  lamp: { W: [-18, 42], C: [18, 42] },
  switch: { a: [-50, 0], b: [50, 0] },
  ac: { L: [-26, 40], N: [26, 40] },
  outlet: { W: [-18, 40], L: [18, 40] },
  sw3: { c: [-50, 4], t1: [50, -14], t3: [50, 22] },
  brk: { Lo: [-16, 50], No: [16, 50] },
  jb: { j1: [-33, -20], j2: [0, -20], j3: [33, -20], j4: [-33, 20], j5: [0, 20], j6: [33, 20] } // となりの点と押しまちがえないよう、33ずつ離す
};
// 端子の名前と、書く位置（端子からのずれ・寄せ方）
export const TLABEL = { 'battery.p': ['＋', 16, 7, 'start'], 'battery.n': ['−', -16, 7, 'end'], 'lamp.W': ['W', -15, 6, 'end'], 'lamp.C': ['中心', 15, 6, 'start'],
  'outlet.W': ['W', -15, 6, 'end'], 'sw3.c': ['0', 0, -15, 'middle'], 'brk.Lo': ['黒', -14, 6, 'end'], 'brk.No': ['白', 14, 6, 'start'], 'sw3.t1': ['1', 15, 6, 'start'], 'sw3.t3': ['3', 15, 6, 'start'], 'ac.L': ['黒', -15, 6, 'end'], 'ac.N': ['白', 15, 6, 'start'] };
export const WCOLOR = { k: '#1b1b1b', w: '#ffffff', r: '#d23a2f', n: '#2a6db5' };

function E(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

export function createBoard(host, prob, opt = {}) {
  const st = {
    parts: prob.parts.map(p => Object.assign({ on: false }, p)),
    wires: prob.wires.map(w => Object.assign({}, w)),
    sel: null, selWire: null, color: prob.colors ? 'k' : 'n',
    locked: !!opt.locked, editable: opt.editable !== false, marks: null, ghost: null, uid: 0, hide: !!opt.hideSim
  };
  const VH = Math.max(240, Math.max(...prob.parts.map(p => p.y)) + 90 + (prob.panel ? 70 : 0)); // 分電盤のときは、下に「ブレーカーが落ちた」の帯を出す場所をあける
  const svg = E('svg', { viewBox: `0 0 ${VW} ${VH}`, class: 'board', role: 'img', 'aria-label': '配線の盤面' });
  host.innerHTML = ''; host.appendChild(svg);
  const listeners = [];
  const emit = () => listeners.forEach(f => f());

  // flip：左右を反対にして置く（向かい合った3路スイッチの渡り線がまっすぐになる）
  const tpos = (t) => { const [pid, tn] = t.split('.'); const p = st.parts.find(q => q.id === pid); const d = TPOS[p.type][tn]; return [p.x + (p.flip ? -d[0] : d[0]), p.y + d[1]]; };
  const allTerms = () => st.parts.filter(p => !p.hideTerms).flatMap(p => PARTS[p.type].terms.map(t => tid(p.id, t)));

  // 部品の外枠（線がなるべく部品の上を通らないように使う）
  const BOX = { battery: [-46, -22, 100, 44], bulb: [-26, -38, 52, 70], lamp: [-30, -40, 60, 74], switch: [-40, -40, 80, 84], sw3: [-40, -40, 80, 84], brk: [-32, -40, 64, 80], ac: [-62, -32, 124, 56], outlet: [-32, -26, 64, 50] };
  function crossCount(x1, y1, cx, cy, x2, y2, ends) {
    let n = 0;
    const terms = allTerms().filter(t => !ends.includes(t)).map(tpos);
    for (let i = 2; i <= 18; i++) {
      const t = i / 20, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
      if (x < 6 || x > VW - 6 || y < 6 || y > VH - 6) n += 2;
      terms.forEach(([tx, ty]) => { if (Math.hypot(tx - x, ty - y) < 16) n += 3; });
      st.parts.forEach(p => { const b = BOX[p.type]; if (!b) return; if (x > p.x + b[0] && x < p.x + b[0] + b[2] && y > p.y + b[1] && y < p.y + b[1] + b[3]) n++; });
    }
    return n;
  }
  const pathCache = {};
  function wirePath(w, k) {
    const [x1, y1] = tpos(w.a), [x2, y2] = tpos(w.b);
    const key = [x1, y1, x2, y2, k].join(',');
    if (pathCache[key]) return pathCache[key];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = -(y2 - y1) / d, ny = (x2 - x1) / d;
    let best = null;
    [0, 30, -30, 60, -60, 95, -95, 130, -130].forEach((o, i) => {
      const off = o + (o >= 0 ? 1 : -1) * k * 14;
      const cx = mx + nx * off, cy = my + ny * off + 10;
      const sc = crossCount(x1, y1, cx, cy, x2, y2, [w.a, w.b]) * 10 + i;
      if (!best || sc < best.sc) best = { sc, cx, cy };
    });
    return pathCache[key] = `M${x1} ${y1} Q${best.cx.toFixed(1)} ${best.cy.toFixed(1)} ${x2} ${y2}`;
  }

  function sim() { if (st.hide) return { short: false, V: {}, I: {}, wireI: {}, lit: {} }; const sw = {}; st.parts.forEach(p => { if (PARTS[p.type].sw) sw[p.id] = p.on; }); return solve(st.parts, st.wires, sw); }

  const swState = () => { const s = {}; st.parts.forEach(p => { if (PARTS[p.type].sw) s[p.id] = p.on; }); return s; };
  function render() {
    let r = sim();
    // ショートしたら、その回路のブレーカーだけが落ちる
    if (r.short && !st.hide) {
      const b = tripBreaker(st.parts, st.wires, swState());
      if (b) { const p = st.parts.find(q => q.id === b); p.on = false; p.trip = true; r = sim(); }
    }
    const swNow = swState();
    let hot = r.short ? shortPath(st.parts, st.wires, swNow) : [];
    const tripped = st.parts.filter(p => p.trip);
    let stillShort = false;
    if (tripped.length) {
      const s2 = Object.assign({}, swNow); tripped.forEach(p => { s2[p.id] = true; });
      stillShort = solve(st.parts, st.wires, s2).short;
      if (stillShort) hot = shortPath(st.parts, st.wires, s2);
    }
    svg.innerHTML = ''; svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
    E('rect', { x: 0, y: 0, width: VW, height: VH, rx: 14, class: 'bd-bg' }, svg);
    if (prob.panel) { const q = prob.panel; E('rect', { x: q.x, y: q.y, width: q.w, height: q.h, rx: 12, class: 'panel-body' }, svg); E('text', { x: q.x + 12, y: q.y + 22, class: 'panel-t' }, svg).textContent = '分電盤';
      // 電源からブレーカーへの母線（中でつながっている黒と白）
      const src = st.parts.find(p => PARTS[p.type].src), bk = st.parts.filter(p => p.type === 'brk');
      if (src && bk.length) {
        const xr = Math.max(...bk.map(p => p.x)), yb = Math.min(...bk.map(p => p.y)) - 38;
        [['w', 14], ['k', 24]].forEach(([c, dy]) => {
          const yy = yb - dy;
          const d = `M${src.x + 60} ${src.y - 8 + (c === 'k' ? 10 : 0)} H${src.x + 80 - (c === 'k' ? 8 : 0)} V${yy} H${xr + (c === 'k' ? 6 : -6)}` + bk.map(p => ` M${p.x + (c === 'k' ? -6 : 6)} ${yy} V${yb}`).join('');
          if (c === 'w') E('path', { d, class: 'bus-edge' }, svg);
          E('path', { d, class: 'bus', stroke: WCOLOR[c] }, svg);
        });
      }
    }
    // 線（同じ2端子の線は少しずらす）
    const seen = {};
    const gW = E('g', {}, svg);
    const ghostG = E('g', {}, svg);
    st.wires.forEach(w => {
      const key = [w.a, w.b].sort().join('|'); const k = seen[key] = (seen[key] ?? -1) + 1;
      const d = wirePath(w, k), g = E('g', { class: 'wire' + (w.fixed ? ' fixed' : '') + (st.selWire === w.id ? ' sel' : '') + ((st.marks && st.marks.wires.includes(w.id)) || hot.includes(w.id) ? ' bad' : ''), 'data-wire': w.id }, gW);
      E('path', { d, class: 'w-grab' }, g); // 見えない、押せる幅（約44px）
      E('path', { d, class: 'w-hit' }, g);
      if (w.color === 'w') E('path', { d, class: 'w-edge' }, g);
      E('path', { d, class: 'w-core', stroke: WCOLOR[w.color || 'n'] }, g);
      const I = r.wireI[w.id] || 0;
      if (!r.short && Math.abs(I) > 0.02) E('path', { d, class: 'w-flow' + (I < 0 ? ' rev' : '') }, g);
      if (w.broken && !w.hideBreak) { const [x1, y1] = tpos(w.a), [x2, y2] = tpos(w.b); E('text', { x: (x1 + x2) / 2, y: (y1 + y2) / 2 + 30, class: 'w-break' }, g).textContent = '×'; }
    });
    // 白い線のお手本は、灰色のふちに白の点線（背景の上でも「白」とわかるように）
    if (st.ghost) st.ghost.forEach((w) => {
      if (w.color === 'w') { E('path', { d: wirePath(w, 0), class: 'ghost ghost-edge', stroke: '#6b6b6b' }, ghostG); E('path', { d: wirePath(w, 0), class: 'ghost ghost-w', stroke: '#ffffff' }, ghostG); }
      else E('path', { d: wirePath(w, 0), class: 'ghost', stroke: WCOLOR[w.color || 'n'] }, ghostG);
    });
    // 部品
    st.parts.forEach(p => drawPart(p, r));
    // 端子
    st.parts.forEach(p => !p.hideTerms && PARTS[p.type].terms.forEach(t => {
      const id = tid(p.id, t), [x, y] = tpos(id);
      const g = E('g', { class: 'term' + (st.sel === id ? ' sel' : ''), 'data-term': id }, svg);
      if (st.sel === id) E('circle', { cx: x, cy: y, r: 17, class: 't-ring' }, g);
      const fill = p.type === 'ac' || p.type === 'brk' ? (t[0] === 'L' ? '#1b1b1b' : '#ffffff') : p.type === 'jb' ? '#8a96a3' : '#d0a53a';
      E('circle', { cx: x, cy: y, r: p.type === 'jb' ? 8 : 10, fill, class: 't-dot' }, g);
      const lab = TLABEL[p.type + '.' + t], fl = p.flip ? -1 : 1, anc = lab && p.flip ? { start: 'end', end: 'start' }[lab[3]] || lab[3] : lab && lab[3];
      if (lab) E('text', { x: x + fl * lab[1], y: y + lab[2], 'text-anchor': anc, class: 't-lab' + (p.type === 'battery' ? ' big' : '') }, g).textContent = lab[0];
      if (opt.showLive && r.V[id] != null && r.V[id] > 0.5 && !r.short) E('circle', { cx: x + 11, cy: y - 11, r: 5, class: 'live' }, g);
    }));
    if (tripped.length && !r.short) {
      // 使いすぎで落ちたブレーカー（over）はショートではないので、ショートの言葉を使わない
      const over = !stillShort && tripped.every(p => p.over);
      const bh = st.editable || !st.locked ? 64 : 44, by = VH - bh - 8;
      E('rect', { x: 8, y: by, width: VW - 16, height: bh, rx: 10, class: 'short-bar' + (stillShort ? '' : over ? ' over' : ' fixed') }, svg);
      E('text', { x: VW / 2, y: by + 28, class: 'short-txt' }, svg).textContent = stillShort ? `ショート！ ${tripped.map(p => p.name).join('・')}のブレーカーが落ちました` : over ? `${tripped.map(p => p.name).join('・')}のブレーカーが落ちています` : 'ショートの近道がなくなりました';
      if (st.editable || !st.locked) E('text', { x: VW / 2, y: by + 50, class: 'short-sub' }, svg).textContent = stillShort ? (st.editable ? '近道の線をはずして、ブレーカーを入れなおそう' : '近道をなくさないと、入れてもまた落ちます') : over ? 'なぜ落ちたのかを確かめてから、入れなおそう' : 'ブレーカーをタップして、入れなおそう';
    }
    // 測る道具を当てた所（印）
    (st.probes || []).forEach(q => {
      const [x, y] = tpos(q.t), g = E('g', { class: 'probe ' + q.cls }, svg);
      if (q.cls.includes('lit')) E('circle', { cx: x, cy: y, r: 22, class: 'probe-glow' }, g);
      E('circle', { cx: x, cy: y, r: 16, class: 'probe-ring' }, g);
      if (q.label && q.cls === 'pick') { E('rect', { x: x - 24, y: y - 44, width: 48, height: 22, rx: 11, class: 'probe-tag' }, g); E('text', { x, y: y - 28, class: 'probe-txt' }, g).textContent = q.label; }
    });
    if (r.short) {
      const src = st.parts.find(p => PARTS[p.type].src);
      // 帯が部品や端子に重ならないように、分電盤のとき以外は盤面を下にのばして、その下に出す
      const bh = st.editable ? 64 : 44, by = prob.panel ? VH - bh - 8 : VH;
      if (!prob.panel) svg.setAttribute('viewBox', `0 0 ${VW} ${VH + bh + 8}`);
      E('rect', { x: 8, y: by, width: VW - 16, height: bh, rx: 10, class: 'short-bar' }, svg);
      E('text', { x: VW / 2, y: by + 28, class: 'short-txt' }, svg).textContent = src.type === 'ac' ? 'ショート！ ブレーカーが落ちました' : 'ショート！ 電池が熱くなっています';
      if (st.editable) E('text', { x: VW / 2, y: by + 50, class: 'short-sub' }, svg).textContent = '近道の線をタップして、はずそう';
    }
    st.last = r;
  }

  function drawPart(p, r) {
    const g = E('g', { class: 'part p-' + p.type + (st.marks && st.marks.parts.includes(p.id) ? ' bad' : ''), 'data-part': p.id }, svg);
    const { x, y } = p, on = p.on;
    if (p.type === 'battery') {
      E('rect', { x: x - 44, y: y - 20, width: 70, height: 40, rx: 6, class: 'bat-body' }, g);
      E('rect', { x: x + 26, y: y - 20, width: 18, height: 40, rx: 4, class: 'bat-cap' }, g);
      E('rect', { x: x + 44, y: y - 7, width: 6, height: 14, rx: 2, class: 'bat-nub' }, g);
      E('text', { x: x - 10, y: y + 6, class: 'bat-txt' }, g).textContent = '乾電池';
      if (r.short) E('rect', { x: x - 48, y: y - 24, width: 102, height: 48, rx: 9, class: 'hot' }, g);
    } else if (p.type === 'bulb' || p.type === 'lamp') {
      const R = p.type === 'lamp' ? 26 : 22, I = r.I[p.id] || 0, lit = r.lit[p.id] && !r.short;
      if (lit) E('circle', { cx: x, cy: y - 10, r: R + 10 + 10 * Math.min(1, I), class: 'glow', opacity: 0.35 + 0.5 * Math.min(1, I) }, g);
      E('circle', { cx: x, cy: y - 10, r: R, class: 'glass' }, g);
      if (lit) E('circle', { cx: x, cy: y - 10, r: R - 1, class: 'glass-lit', opacity: Math.min(1, 0.25 + I * 0.85) }, g);
      E('path', { d: `M${x - 8} ${y + 4} L${x - 6} ${y - 14} L${x - 2} ${y - 8} L${x + 2} ${y - 14} L${x + 6} ${y - 8} L${x + 8} ${y + 4}`, class: 'fila' + (lit ? ' on' : '') }, g);
      E('rect', { x: x - 15, y: y + 12, width: 30, height: 16, rx: 3, class: 'base' }, g);
      if (p.dead && !p.hideDead) E('text', { x, y: y - 4, class: 'dead' }, g).textContent = '切れ';
    } else if (p.type === 'switch') {
      E('rect', { x: x - 40, y: y - 26, width: 80, height: 52, rx: 10, class: 'sw-body' + (on ? ' on' : '') + (st.locked ? ' locked' : '') }, g);
      E('circle', { cx: x - 22, cy: y + 4, r: 4, class: 'sw-pin' }, g);
      E('circle', { cx: x + 22, cy: y + 4, r: 4, class: 'sw-pin' }, g);
      E('line', on ? { x1: x - 22, y1: y + 4, x2: x + 22, y2: y + 4, class: 'sw-lever' } : { x1: x - 22, y1: y + 4, x2: x + 14, y2: y - 16, class: 'sw-lever' }, g);
      E('rect', { x: x - 18, y: y - 44, width: 36, height: 22, rx: 11, class: 'sw-badge' + (on ? ' on' : '') }, g);
      E('text', { x, y: y - 28, class: 'sw-state' + (on ? ' on' : '') }, g).textContent = on ? '入' : '切';
    } else if (p.type === 'sw3') {
      // 0 の端子が、1 か 3 のどちらかにつながる。バッジは今つながっている向き
      E('rect', { x: x - 40, y: y - 26, width: 80, height: 52, rx: 10, class: 'sw-body sw3-body' + (st.locked ? ' locked' : '') }, g);
      const f = p.flip ? -1 : 1;
      E('circle', { cx: x - 22 * f, cy: y + 4, r: 4, class: 'sw-pin' }, g);
      E('circle', { cx: x + 22 * f, cy: y - 10, r: 4, class: 'sw-pin' }, g);
      E('circle', { cx: x + 22 * f, cy: y + 18, r: 4, class: 'sw-pin' }, g);
      E('line', { x1: x - 22 * f, y1: y + 4, x2: x + 22 * f, y2: on ? y + 18 : y - 10, class: 'sw-lever' }, g);
      E('rect', { x: x - 26, y: y - 44, width: 52, height: 22, rx: 11, class: 'sw-badge sw3-badge' }, g);
      E('text', { x, y: y - 28, class: 'sw-state sw3-state' }, g).textContent = on ? '0−3' : '0−1';
    } else if (p.type === 'brk') {
      // 2極のブレーカー：入のとき黒と白の両方がつながる。ショートで「落ちた」
      E('rect', { x: x - 30, y: y - 38, width: 60, height: 76, rx: 8, class: 'brk-body' + (on ? ' on' : '') + (p.trip ? ' trip' : '') }, g);
      E('text', { x, y: y - 20, class: 'brk-name' }, g).textContent = p.name || '';
      E('rect', { x: x - 11, y: y - 12, width: 22, height: 26, rx: 5, class: 'brk-slot' }, g);
      E('rect', { x: x - 9, y: on ? y - 10 : y + 2, width: 18, height: 10, rx: 3, class: 'brk-lever' + (on ? ' on' : '') }, g);
      E('text', { x, y: y + 31, class: 'brk-state' + (on ? ' on' : '') + (p.trip ? ' trip' : '') }, g).textContent = p.trip ? '落ちた' : on ? '入' : '切';
    } else if (p.type === 'ac') {
      E('rect', { x: x - 60, y: y - 30, width: 120, height: 52, rx: 10, class: 'ac-body' }, g);
      E('text', { x, y: y - 6, class: 'ac-txt' }, g).textContent = '家の電源';
      E('text', { x, y: y + 13, class: 'ac-sub' }, g).textContent = '100V';
    } else if (p.type === 'jb') {
      E('circle', { cx: x, cy: y, r: 50, class: 'jb-body' }, g);
    } else if (p.type === 'outlet') {
      const live = r.lit[p.id] && !r.short;
      E('rect', { x: x - 30, y: y - 24, width: 60, height: 46, rx: 9, class: 'out-body' + (live ? ' on' : '') }, g);
      E('rect', { x: x - 15, y: y - 13, width: 6, height: 18, rx: 2, class: 'slot' }, g);
      E('rect', { x: x + 9, y: y - 10, width: 6, height: 14, rx: 2, class: 'slot' }, g);
      if (live) E('text', { x, y: y - 32, class: 'out-v' }, g).textContent = '100V';
    }
    if (p.name && p.type !== 'brk') E('text', { x, y: p.type === 'switch' || p.type === 'sw3' ? y + 46 : p.type === 'jb' ? y - 58 : y + 68, class: 'p-name' }, g).textContent = p.name;
    if (p.type === 'switch' || p.type === 'sw3') g.style.cursor = st.locked ? 'default' : 'pointer';
  }

  // ---------- 操作 ----------
  const toSvg = (e) => { const b = svg.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * VW, (e.clientY - b.top) / b.height * VH]; };
  const nearTerm = ([x, y]) => { let best = null, bd = 30; allTerms().forEach(t => { const [tx, ty] = tpos(t); const d = Math.hypot(tx - x, ty - y); if (d < bd) { bd = d; best = t; } }); return best; };
  // 押した点にいちばん近い線（24 以内）。線が近くに並ぶ所でも、ねらった線をえらぶ
  const nearWire = ([x, y]) => {
    let best = null, bd = 24;
    svg.querySelectorAll('[data-wire]').forEach(g => {
      const pth = g.querySelector('.w-core'); if (!pth || !pth.getTotalLength) return;
      const L = pth.getTotalLength();
      for (let s = 0; s <= L; s += 4) { const q = pth.getPointAtLength(s), dd = Math.hypot(q.x - x, q.y - y); if (dd < bd) { bd = dd; best = g; } }
    });
    return best;
  };
  let down = null, rubber = null;
  svg.addEventListener('pointerdown', e => {
    const probing = opt.probe && opt.probe();
    const p = toSvg(e), t = st.editable || probing ? nearTerm(p) : null;
    down = { p, t, moved: false, target: e.target };
    if (t) svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove', e => {
    if (!down) return; const p = toSvg(e);
    if (Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) > 10) down.moved = true;
    if (down.t && down.moved) {
      const [x1, y1] = tpos(down.t);
      if (!rubber) rubber = E('line', { class: 'rubber', stroke: WCOLOR[st.color] }, svg);
      rubber.setAttribute('x1', x1); rubber.setAttribute('y1', y1); rubber.setAttribute('x2', p[0]); rubber.setAttribute('y2', p[1]);
    }
  });
  svg.addEventListener('pointerup', e => {
    if (!down) return; const p = toSvg(e), d = down; down = null;
    if (rubber) { rubber.remove(); rubber = null; }
    if (d.t && opt.probe && opt.probe()) { if (!d.moved || nearTerm(p) === d.t) opt.onProbe(d.t); return; } // 測る道具を当てる
    if (d.t && d.moved) { const t2 = nearTerm(p); if (t2 && t2 !== d.t) addWire(d.t, t2); st.sel = null; render(); emit(); return; }
    if (d.moved) return;
    if (d.t) { // 端子をタップ
      st.selWire = null;
      if (!st.sel) st.sel = d.t; else if (st.sel === d.t) st.sel = null; else { addWire(st.sel, d.t); st.sel = null; }
      render(); emit(); return;
    }
    const wEl = nearWire(p) || (d.target.closest && d.target.closest('[data-wire]'));
    if (wEl && st.editable) { const w = st.wires.find(x => x.id === wEl.dataset.wire); if (w && !w.fixed) { st.selWire = st.selWire === w.id ? null : w.id; st.sel = null; render(); emit(); return; } }
    const pEl = d.target.closest && d.target.closest('[data-part]');
    if (pEl) { const pt = st.parts.find(q => q.id === pEl.dataset.part); if (PARTS[pt.type].sw && !st.locked) { pt.on = !pt.on; pt.trip = false; st.marks = null; render(); emit(); if (opt.onSwitch) opt.onSwitch(pt); return; } }
    if (st.sel || st.selWire) { st.sel = null; st.selWire = null; render(); emit(); }
  });
  // iPhone などで、指の操作がとちゅうで取り消されたとき（着信・2本指など）は、引きかけの線を消す
  svg.addEventListener('pointercancel', () => { down = null; if (rubber) { rubber.remove(); rubber = null; } });
  function addWire(a, b) {
    if (st.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) return;
    st.wires.push({ id: 'u' + (++st.uid), a, b, color: st.color });
    st.marks = null; st.ghost = null;
  }

  render();
  return {
    get state() { return st; },
    get sim() { return st.last; },
    on(f) { listeners.push(f); },
    setColor(c) { st.color = c; const w = st.wires.find(x => x.id === st.selWire); if (w && !w.fixed) { w.color = c; st.marks = null; render(); emit(); } },
    removeSelected() { st.wires = st.wires.filter(w => w.id !== st.selWire); st.selWire = null; st.marks = null; render(); emit(); },
    clearUser() { st.wires = st.wires.filter(w => w.fixed); st.sel = st.selWire = null; st.marks = null; st.ghost = null; render(); emit(); },
    mark(m) { st.marks = m; render(); },
    ghost(ws) { st.ghost = ws; render(); },
    setSwitches(s) { st.parts.forEach(p => { if (p.id in s) p.on = s[p.id]; }); render(); },
    lock(v) { st.locked = v; render(); },
    setEditable(v) { st.editable = v; render(); },
    reveal() { st.hide = false; render(); },
    setProbes(list) { st.probes = list; render(); },
    render
  };
}
