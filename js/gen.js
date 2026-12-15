import { solve, check, continuity, penLit, volts } from './sim.js?v=2026.12.11-61';
// 練習問題を作る（配置は毎回変わる）。各問題には、正しい配線の例（solution）がついている。
export const SLOTS = [[100, 60], [262, 60], [100, 185], [262, 185], [100, 310], [262, 310], [100, 435], [262, 435]];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
let wid = 0;
const W = (a, b, color) => ({ id: 'w' + (++wid), a, b, color: color || null });

// 部品を、重ならないマスにばらばらに置く。電源はいちばん上の段に置く（迷わないように）
function place(parts) {
  const src = parts.filter(p => p.type === 'battery' || p.type === 'ac');
  const rest = parts.filter(p => !src.includes(p));
  const rows = Math.max(2, Math.ceil(parts.length / 2));
  const top = shuffle([0, 1]);
  const others = shuffle([...[0, 1].filter(i => i !== top[0]), ...[2, 3, 4, 5, 6, 7].slice(0, rows * 2 - 2)]);
  src.forEach(p => { [p.x, p.y] = SLOTS[top[0]]; });
  rest.forEach((p, i) => { [p.x, p.y] = SLOTS[others[i]]; });
  return parts;
}
const mk = (o) => Object.assign({ parts: [], wires: [], rules: false, colors: false, kind: 'build', goal: {} }, o);

// ---------- 第1章 電気の輪 ----------
const ch1 = {
  build1() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球' }]);
    return mk({ title: '豆電球を光らせよう', text: '乾電池の＋から出た電気が、豆電球を通って−にもどる「輪」を作ろう。', parts, goal: { L1: '1' },
      solution: [W('B.p', 'L1.a'), W('L1.b', 'B.n')], hints: ['電気は＋から出て、−にもどります。', '＋と豆電球の片方の端子、豆電球のもう片方と−をつなぎます。'] });
  },
  build1b() {
    const p = ch1.build1(); const s = p.solution, k = Math.random() < 0.5 ? 0 : 1;
    p.wires = [Object.assign({}, s[k], { fixed: true })]; p.solution = [s[1 - k]]; p.title = 'あと1本で光らせよう';
    p.text = '線が1本だけつながっています。あと1本で輪を完成させよう。'; return p;
  },
  build2() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球A' }, { id: 'L2', type: 'bulb', name: '豆電球B' }]);
    return mk({ title: '2つとも光らせよう', text: '豆電球を2つとも光らせよう。つなぎ方は1つではありません。', parts, goal: { L1: '1', L2: '1' },
      solution: [W('B.p', 'L1.a'), W('L1.b', 'L2.a'), W('L2.b', 'B.n')], hints: ['どちらの豆電球も、＋から−への輪の中に入れます。', '＋→A→B→−のように1本道でつなぐか、AとBを別々の輪にします。'] });
  },
  quiz() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球' }]);
    const v = pick(['ok', 'gap', 'both', 'same', 'short']);
    const ws = { ok: [W('B.p', 'L1.a'), W('L1.b', 'B.n')], gap: [W('B.p', 'L1.a')], both: [W('B.p', 'L1.a'), W('L1.b', 'B.p')],
      same: [W('B.p', 'L1.a'), W('L1.a', 'B.n')], short: [W('B.p', 'L1.a'), W('L1.b', 'B.n'), W('B.p', 'B.n')] }[v];
    const ans = { ok: 0, gap: 1, both: 1, same: 2, short: 2 }[v];
    const ex = { ok: '＋から豆電球を通って−にもどる輪ができているので、光ります。', gap: '−にもどる線がないので、輪が切れています。電気は流れず、光りません。',
      both: '2本とも＋につながっていて、−にもどる道がありません。輪にならないので光りません。',
      same: '2本の線が豆電球の同じ端子につながっています。電気は豆電球を通らずに＋から−へ流れてしまう、ショートです。',
      short: '＋と−を直接つなぐ線があります。電気は楽な道（豆電球を通らない道）に流れるので、ショートです。電池が熱くなって危険です。' }[v];
    return mk({ kind: 'quiz', hide: true, title: 'この豆電球はどうなる？', text: '線のつながり方をよく見て答えよう。答えると、本当に電気を流してみます。', parts, wires: ws.map(w => Object.assign(w, { fixed: true })),
      choices: ['光る', '光らない', 'ショート（危ない）'], answer: ans, explain: ex, goal: {} });
  }
};

// ---------- 第2章 スイッチ ----------
const ch2 = {
  one() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球' }, { id: 's1', type: 'switch', name: 'スイッチ' }]);
    return mk({ title: 'スイッチで点けたり消したり', text: 'スイッチを入れると光り、切ると消えるようにしよう。', parts, goal: { L1: 's1' },
      solution: [W('B.p', 's1.a'), W('s1.b', 'L1.a'), W('L1.b', 'B.n')], hints: ['スイッチは、輪の途中に入れる「切れ目」です。', '＋→スイッチ→豆電球→−の1本道にします。'] });
  },
  each() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球A' }, { id: 'L2', type: 'bulb', name: '豆電球B' }, { id: 's1', type: 'switch', name: 'スイッチA' }, { id: 's2', type: 'switch', name: 'スイッチB' }]);
    return mk({ title: 'それぞれのスイッチで', text: 'スイッチAで豆電球A、スイッチBで豆電球Bを、別々に点けたり消したりしよう。', parts, goal: { L1: 's1', L2: 's2' },
      solution: [W('B.p', 's1.a'), W('s1.b', 'L1.a'), W('L1.b', 'B.n'), W('B.p', 's2.a'), W('s2.b', 'L2.a'), W('L2.b', 'B.n')],
      hints: ['輪を2つ作ります。どちらの輪も、電池の＋から出て−にもどります（分かれ道）。', '＋→スイッチA→豆電球A→−、と、＋→スイッチB→豆電球B→−。1つの端子に線を2本つないでもかまいません。'] });
  },
  both() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球A' }, { id: 'L2', type: 'bulb', name: '豆電球B' }, { id: 's1', type: 'switch', name: 'スイッチ' }]);
    return mk({ title: '1つのスイッチで2つとも', text: 'スイッチ1つで、豆電球を2つとも点けたり消したりしよう。', parts, goal: { L1: 's1', L2: 's1' },
      solution: [W('B.p', 's1.a'), W('s1.b', 'L1.a'), W('L1.b', 'B.n'), W('s1.b', 'L2.a'), W('L2.b', 'B.n')],
      hints: ['スイッチを、2つの豆電球の「手前」に入れます。', '＋→スイッチ→そこから豆電球Aと豆電球Bへ分かれて、それぞれ−へ。'] });
  },
  and() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球' }, { id: 's1', type: 'switch', name: 'スイッチA' }, { id: 's2', type: 'switch', name: 'スイッチB' }]);
    return mk({ title: '両方入れたときだけ', text: 'スイッチAとスイッチBを、両方とも入れたときだけ光るようにしよう。', parts, goal: { L1: 's1&&s2' },
      solution: [W('B.p', 's1.a'), W('s1.b', 's2.a'), W('s2.b', 'L1.a'), W('L1.b', 'B.n')],
      hints: ['どちらか1つでも切れていたら、輪が切れるようにします。', '＋→スイッチA→スイッチB→豆電球→−の1本道（直列）にします。'] });
  },
  or() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球' }, { id: 's1', type: 'switch', name: 'スイッチA' }, { id: 's2', type: 'switch', name: 'スイッチB' }]);
    return mk({ title: 'どちらか入れたら', text: 'スイッチAかスイッチBの、どちらか1つでも入れたら光るようにしよう。', parts, goal: { L1: 's1||s2' },
      solution: [W('B.p', 's1.a'), W('B.p', 's2.a'), W('s1.b', 'L1.a'), W('s2.b', 'L1.a'), W('L1.b', 'B.n')],
      hints: ['電気が通れる道を2本用意します（分かれ道・並列）。', 'スイッチAとスイッチBを横に並べて、どちらを通っても豆電球へ行けるようにします。'] });
  },
  quiz() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球' }, { id: 's1', type: 'switch', name: 'スイッチ' }]);
    const v = pick(['ok', 'across', 'dangle', 'ok2']);
    const ws = { ok: [W('B.p', 's1.a'), W('s1.b', 'L1.a'), W('L1.b', 'B.n')], ok2: [W('B.p', 'L1.a'), W('L1.b', 's1.a'), W('s1.b', 'B.n')],
      across: [W('B.p', 'L1.a'), W('L1.b', 'B.n'), W('s1.a', 'L1.a'), W('s1.b', 'L1.b')], dangle: [W('B.p', 'L1.a'), W('L1.b', 'B.n'), W('s1.a', 'L1.b')] }[v];
    const ans = { ok: 0, ok2: 0, across: 2, dangle: 0 }[v];
    const ex = { ok: 'スイッチが輪の途中に入っているので、入れると輪がつながって光ります。', ok2: 'スイッチは豆電球の後ろ（−の側）にあっても、輪の途中なら同じように働きます。入れると光ります。',
      across: 'スイッチが豆電球と横並びにつながっています。入れると電気は豆電球を通らずスイッチを通ってしまう、ショートです。',
      dangle: 'スイッチの片方しかつながっていないので、スイッチは輪に入っていません。豆電球は最初から光っていて、スイッチを入れても光ったままです。' }[v];
    return mk({ kind: 'quiz', title: 'スイッチを入れると？', text: '今はスイッチが「切」です。スイッチを入れると、どうなるかな。', parts, wires: ws.map(w => Object.assign(w, { fixed: true })),
      choices: ['光る（光ったまま）', '光らない', 'ショート（危ない）'], answer: ans, explain: ex, goal: {} });
  }
};

// ---------- 第3章 家の電気 100V ----------
const ch3 = {
  lamp() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯（イ）' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }]);
    return mk({ title: '電灯とスイッチ', text: 'スイッチ（イ）で電灯（イ）を点けたり消したりしよう。電線の色と、決まりにも気をつけよう。', parts, goal: { R1: 's1' }, rules: true, colors: true,
      solution: [W('A.L', 's1.a', 'k'), W('s1.b', 'R1.C', 'r'), W('A.N', 'R1.W', 'w')],
      hints: ['白は電灯の受金側（W）へ。黒はスイッチへ。スイッチから電灯へは帰り線です。', '電源の白→電灯のW（白い線）。電源の黒→スイッチ（黒い線）。スイッチのもう片方→電灯のもう1つの端子（赤い線）。'] });
  },
  outlet() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'O1', type: 'outlet', name: 'コンセント' }]);
    return mk({ title: 'コンセント', text: 'コンセントに、いつも電気が来るようにしよう。', parts, goal: { O1: '1' }, rules: true, colors: true,
      solution: [W('A.L', 'O1.L', 'k'), W('A.N', 'O1.W', 'w')], hints: ['コンセントにはスイッチがいりません。電源から直接つなぎます。', '電源の白→コンセントのW（白い線）、電源の黒→コンセントのもう片方（黒い線）。'] });
  },
  room() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯（イ）' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }, { id: 'O1', type: 'outlet', name: 'コンセント' }]);
    return mk({ title: '電灯とコンセント', text: 'スイッチ（イ）で電灯（イ）を。コンセントにはいつも電気を。', parts, goal: { R1: 's1', O1: '1' }, rules: true, colors: true,
      solution: [W('A.L', 's1.a', 'k'), W('A.L', 'O1.L', 'k'), W('s1.b', 'R1.C', 'r'), W('A.N', 'R1.W', 'w'), W('A.N', 'O1.W', 'w')],
      hints: ['白は電灯とコンセントのWへ。黒はスイッチとコンセントへ。', '1つの端子に線を2本つないでかまいません（本物ではジョイントボックスの中でつなぎます）。'] });
  },
  two1() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯（イ）' }, { id: 'R2', type: 'lamp', name: '電灯（イ）' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }]);
    return mk({ title: '1つのスイッチで電灯2つ', text: 'スイッチ（イ）で、電灯（イ）を2つとも点けたり消したりしよう。', parts, goal: { R1: 's1', R2: 's1' }, rules: true, colors: true,
      solution: [W('A.L', 's1.a', 'k'), W('s1.b', 'R1.C', 'r'), W('s1.b', 'R2.C', 'r'), W('A.N', 'R1.W', 'w'), W('A.N', 'R2.W', 'w')],
      hints: ['どちらの電灯にも、白を受金側（W）へ。', 'スイッチから出る帰り線を、2つの電灯の中心側へ分けます。'] });
  },
  two2() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯（イ）' }, { id: 'R2', type: 'lamp', name: '電灯（ロ）' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }, { id: 's2', type: 'switch', name: 'スイッチ（ロ）' }]);
    return mk({ title: '2つのスイッチと電灯', text: 'スイッチ（イ）で電灯（イ）、スイッチ（ロ）で電灯（ロ）。同じ文字どうしが組です。', parts, goal: { R1: 's1', R2: 's2' }, rules: true, colors: true,
      solution: [W('A.L', 's1.a', 'k'), W('A.L', 's2.a', 'k'), W('s1.b', 'R1.C', 'r'), W('s2.b', 'R2.C', 'r'), W('A.N', 'R1.W', 'w'), W('A.N', 'R2.W', 'w')],
      hints: ['黒は両方のスイッチへ、白は両方の電灯のWへ。', 'スイッチ（イ）→電灯（イ）、スイッチ（ロ）→電灯（ロ）へ帰り線（赤）を引きます。'] });
  },
  quiz() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯（イ）' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }]);
    const v = pick(['ok', 'swWhite', 'lampW', 'whiteHot']);
    const ws = { ok: [W('A.L', 's1.a', 'k'), W('s1.b', 'R1.C', 'r'), W('A.N', 'R1.W', 'w')],
      swWhite: [W('A.N', 's1.a', 'w'), W('s1.b', 'R1.W', 'r'), W('A.L', 'R1.C', 'k')],
      lampW: [W('A.L', 's1.a', 'k'), W('s1.b', 'R1.W', 'r'), W('A.N', 'R1.C', 'w')],
      whiteHot: [W('A.L', 's1.a', 'w'), W('s1.b', 'R1.C', 'r'), W('A.N', 'R1.W', 'w')] }[v];
    const ans = { ok: 0, swWhite: 1, lampW: 2, whiteHot: 3 }[v];
    const ex = ['決まりどおりです。黒でスイッチへ、白で受金側へ、帰り線でスイッチから電灯へ。',
      'スイッチが白（もどる側）に入っています。電灯は点いたり消えたりしますが、スイッチを切っても電灯まで黒の電気が来ていて、電球を替えるときに感電のおそれがあります。',
      '電灯の受金側（W）に白がつながっていません。受金は電球の口金にふれる金具なので、ここに電気が来ると、電球を替えるときに感電のおそれがあります。',
      '白い電線を、電気を送る側（黒の側）に使っています。白は「もどる側（接地側）」の目じるしなので、送る側に使うと見まちがえのもとになります。電源から送る側は黒にします。'][ans];
    return mk({ kind: 'quiz', hide: true, title: 'この配線は？', text: '線の色と、どこにつながっているかを見よう。決まりどおりかな？', parts, wires: ws.map(w => Object.assign(w, { fixed: true })), rules: true, colors: true,
      choices: ['決まりどおり', 'スイッチが白の側に入っている', '電灯の受金側に白が来ていない', '白い電線を送る側に使っている'], answer: ans, explain: ex, goal: {} });
  }
};

// ---------- 第4章 部屋の配線（ジョイントボックス・単線図） ----------
const BOX_SLOTS = [[70, 60], [290, 60], [70, 205], [290, 205], [70, 350], [290, 350], [180, 440]]; // 7つめ（器具が5つのとき）は下にずらして、となりのラベルと重ならないように
function placeBox(parts) {
  const ac = parts.find(p => p.type === 'ac'), jb = parts.find(p => p.type === 'jb');
  const top = Math.random() < 0.5 ? 0 : 1;
  [ac.x, ac.y] = BOX_SLOTS[top]; [jb.x, jb.y] = [180, 205];
  const rest = parts.filter(p => p !== ac && p !== jb);
  const free = shuffle(BOX_SLOTS.filter((_, i) => i !== top && i !== 6 || (i === 6 && rest.length > 4)));
  rest.forEach((p, i) => { [p.x, p.y] = free[i]; });
  return parts;
}
// 白→黒→帰り線の順の、ボックスを通す正しい配線（j1＝白、j2＝黒、j3・j4＝帰り線）
function boxSolution(parts) {
  const W = (a, b, c) => ({ id: 'w' + (++wid), a, b, color: c });
  const out = [W('A.N', 'J.j1', 'w'), W('A.L', 'J.j2', 'k')];
  parts.filter(p => p.type === 'lamp' || p.type === 'outlet').forEach(p => out.push(W('J.j1', p.id + '.W', 'w')));
  parts.filter(p => p.type === 'outlet').forEach(p => out.push(W('J.j2', p.id + '.L', 'k')));
  parts.filter(p => p.type === 'switch').forEach((p, i) => {
    out.push(W('J.j2', p.id + '.a', 'k'));
    const j = 'J.j' + (3 + i); out.push(W(p.id + '.b', j, 'r'));
    parts.filter(q => q.type === 'lamp' && q.sw === p.id).forEach(q => out.push(W(j, q.id + '.C', 'r')));
  });
  return out;
}
// ヒントは、その問題にある器具だけを書く（コンセントがない問題で「コンセント」と言わない）
const boxHints = (devs) => {
  const out = devs.some(d => d.type === 'outlet');
  return ['単線図のとおりに、どの線もボックス（点線の丸）を通します。灰色の点がつなぐ所です。',
    `① 白：電源の白→ボックス→電灯${out ? 'とコンセント' : ''}のW。② 黒：電源の黒→ボックス→スイッチ${out ? 'とコンセント' : ''}。③ 帰り線：スイッチ→ボックス→電灯。`];
};
const room = (title, text, devs, goal) => {
  const parts = placeBox([{ id: 'A', type: 'ac' }, { id: 'J', type: 'jb', name: 'ボックス' }, ...devs]);
  return mk({ title, text, parts, goal, rules: true, colors: true, box: true, tansen: true, solution: boxSolution(parts), hints: boxHints(devs) });
};
const ch4 = {
  one: () => room('単線図から配線①', '単線図（お手本）のとおりに、ボックスを通して配線しよう。スイッチ（イ）で電灯（イ）。',
    [{ id: 'R1', type: 'lamp', name: '電灯（イ）', sw: 's1' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }], { R1: 's1' }),
  outlet: () => room('単線図から配線②', 'スイッチ（イ）で電灯（イ）。コンセントにはいつも電気を。',
    [{ id: 'R1', type: 'lamp', name: '電灯（イ）', sw: 's1' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }, { id: 'O1', type: 'outlet', name: 'コンセント' }], { R1: 's1', O1: '1' }),
  two1: () => room('単線図から配線③', 'スイッチ（イ）で、電灯（イ）を2つとも。',
    [{ id: 'R1', type: 'lamp', name: '電灯（イ）', sw: 's1' }, { id: 'R2', type: 'lamp', name: '電灯（イ）', sw: 's1' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }], { R1: 's1', R2: 's1' }),
  two2: () => room('単線図から配線④', 'スイッチ（イ）で電灯（イ）、スイッチ（ロ）で電灯（ロ）。',
    [{ id: 'R1', type: 'lamp', name: '電灯（イ）', sw: 's1' }, { id: 'R2', type: 'lamp', name: '電灯（ロ）', sw: 's2' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }, { id: 's2', type: 'switch', name: 'スイッチ（ロ）' }], { R1: 's1', R2: 's2' }),
  full: () => room('単線図から配線⑤', 'スイッチ（イ）で電灯（イ）、スイッチ（ロ）で電灯（ロ）、コンセントにはいつも電気を。',
    [{ id: 'R1', type: 'lamp', name: '電灯（イ）', sw: 's1' }, { id: 'R2', type: 'lamp', name: '電灯（ロ）', sw: 's2' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }, { id: 's2', type: 'switch', name: 'スイッチ（ロ）' }, { id: 'O1', type: 'outlet', name: 'コンセント' }], { R1: 's1', R2: 's2', O1: '1' }),
  count() {
    const nL = 1 + (Math.random() * 2 | 0), nO = Math.random() * 2 | 0;
    const devs = [];
    for (let i = 0; i < nL; i++) devs.push({ id: 'R' + (i + 1), type: 'lamp', name: '電灯（イ）', sw: 's1' });
    devs.push({ id: 's1', type: 'switch', name: 'スイッチ（イ）' });
    for (let i = 0; i < nO; i++) devs.push({ id: 'O' + (i + 1), type: 'outlet', name: 'コンセント' });
    const parts = placeBox([{ id: 'A', type: 'ac' }, { id: 'J', type: 'jb', name: 'ボックス' }, ...devs]);
    const n = 1 + nL + nO, start = Math.max(1, n - (Math.random() * 4 | 0));
    const choices = [0, 1, 2, 3].map(k => (start + k) + '本');
    return mk({ kind: 'quiz', tansen: true, title: 'ボックスの中の白い線', text: 'この単線図を配線すると、ボックスの中で白い線どうしをつなぐ所には、白い線が何本集まるかな。', parts, wires: [], colors: true,
      choices, answer: n - start, explain: `電源から来る白が1本、電灯のWへ行く白が${nL}本${nO ? '、コンセントのWへ行く白が' + nO + '本' : ''}。全部で${n}本を、ボックスの中で1か所にまとめてつなぎます。`, goal: {} });
  },
  order() {
    const v = Math.random() * 3 | 0;
    return mk({ kind: 'quiz', title: '複線図の手順', text: ['単線図から複線図（本物の線の図）を描くとき、最初に引く線はどれ？', '2番目に引く線はどれ？', '最後に引く線はどれ？'][v],
      parts: placeBox([{ id: 'A', type: 'ac' }, { id: 'J', type: 'jb', name: 'ボックス' }, { id: 'R1', type: 'lamp', name: '電灯（イ）' }, { id: 's1', type: 'switch', name: 'スイッチ（イ）' }, { id: 'O1', type: 'outlet', name: 'コンセント' }]),
      wires: [], colors: true, tansen: true, choices: ['白：電源→電灯・コンセントのW', '黒：電源→スイッチ・コンセント', '帰り線：スイッチ→電灯'], answer: v,
      explain: '順番は ① 白（もどる側を器具へ） ② 黒（送る側をスイッチとコンセントへ） ③ 帰り線（スイッチから電灯へ）。この順に引くと、引き忘れやまちがいがへります。', goal: {} });
  }
};


// ---------- 第5章 3路スイッチ（階段の上と下で） ----------
const S3 = () => [{ id: 's1', type: 'sw3', name: '1階の3路', mark: '3' }, { id: 's2', type: 'sw3', name: '2階の3路', mark: '3' }];
const LAMP3 = () => ({ id: 'R1', type: 'lamp', name: '階段の電灯', mark: 'イ' });
// 3路スイッチ2つは下の段に向かい合わせて置く（右側は左右反対）。渡り線がまっすぐになって見やすい
function face(sws, xl, xr, y) {
  shuffle(sws).forEach((p, i) => { p.x = i ? xr : xl; p.y = y; p.flip = !!i; });
}
function place3(parts) {
  const ac = parts.find(p => p.type === 'ac'), sws = parts.filter(p => p.type === 'sw3'), rest = parts.filter(p => p !== ac && !sws.includes(p));
  const top = Math.random() < 0.5 ? 0 : 1;
  [ac.x, ac.y] = SLOTS[top];
  rest.forEach(p => { [p.x, p.y] = SLOTS[1 - top]; });
  face(sws, 95, 265, 215);
  return parts;
}
function placeBox3(parts) {
  const ac = parts.find(p => p.type === 'ac'), jb = parts.find(p => p.type === 'jb');
  const sws = parts.filter(p => p.type === 'sw3'), rest = parts.filter(p => p !== ac && p !== jb && !sws.includes(p));
  const top = Math.random() < 0.5 ? 0 : 1;
  [ac.x, ac.y] = BOX_SLOTS[top]; [jb.x, jb.y] = [180, 205];
  face(sws, 70, 290, 350);
  const free = [1 - top, ...shuffle([2, 3])];
  rest.forEach((p, i) => { [p.x, p.y] = BOX_SLOTS[free[i]]; });
  return parts;
}
// 電源（黒）が来る3路を pw、電灯へ行く3路を ld とする
function sol3(pw, ld, cross) {
  const t = cross ? ['t3', 't1'] : ['t1', 't3'];
  return [W('A.L', pw + '.c', 'k'), W(pw + '.t1', ld + '.' + t[0], 'r'), W(pw + '.t3', ld + '.' + t[1], 'r'), W(ld + '.c', 'R1.C', 'r'), W('A.N', 'R1.W', 'w')];
}
const hints3 = ['3路スイッチの「0」には、電源の黒か、電灯へ行く帰り線をつなぎます。「1」と「3」は、スイッチどうしをつなぐ渡り線です。',
  '電源の黒→片方の3路の0。その3路の1と、もう片方の3路の1、3と3を渡り線でつなぐ。もう片方の3路の0→電灯の中心側。電灯のWには電源の白。'];
// ボックスのどの点でつなぐかは、線が短くなるように選ぶ（白・黒・渡り線2本・帰り線の5か所）
const JB = { j1: [-28, -20], j2: [0, -20], j3: [28, -20], j4: [-28, 20], j5: [0, 20], j6: [28, 20] };
const T3 = { ac: { L: [-26, 40], N: [26, 40] }, lamp: { W: [-18, 42], C: [18, 42] }, outlet: { W: [-18, 40], L: [18, 40] }, sw3: { c: [-50, 4], t1: [50, -14], t3: [50, 22] } };
export function box3Solution(parts, pw, ld) {
  const P = id => parts.find(p => p.id === id);
  const pos = t => { const [id, k] = t.split('.'), p = P(id), d = T3[p.type][k]; return [p.x + (p.flip ? -d[0] : d[0]), p.y + d[1]]; };
  const devs = parts.filter(p => p.type === 'lamp' || p.type === 'outlet'), outs = parts.filter(p => p.type === 'outlet');
  const groups = [
    { c: 'w', ts: ['A.N', ...devs.map(p => p.id + '.W')] },
    { c: 'k', ts: ['A.L', pw + '.c', ...outs.map(p => p.id + '.L')] },
    { c: 'r', ts: [pw + '.t1', ld + '.t1'] },
    { c: 'r', ts: [pw + '.t3', ld + '.t3'] },
    { c: 'r', ts: [ld + '.c', 'R1.C'] }];
  const J = P('J'), keys = Object.keys(JB);
  const cost = (g, k) => g.ts.reduce((a, t) => { const [x, y] = pos(t); return a + Math.hypot(x - J.x - JB[k][0], y - J.y - JB[k][1]); }, 0);
  let best = null;
  const go = (i, used, sum, pick) => {
    if (best && sum >= best.sum) return;
    if (i === groups.length) { best = { sum, pick: pick.slice() }; return; }
    keys.forEach(k => { if (!used.has(k)) { used.add(k); pick.push(k); go(i + 1, used, sum + cost(groups[i], k), pick); pick.pop(); used.delete(k); } });
  };
  go(0, new Set(), 0, []);
  const out = [];
  groups.forEach((g, i) => g.ts.forEach(t => out.push(W(t, 'J.' + best.pick[i], g.c))));
  return out;
}
const box3Hints = ['どの線もボックス（点線の丸）を通します。順番は ① 白 ② 黒 ③ 渡り線 ④ 帰り線。',
  '① 電源の白→ボックス→電灯のW。② 電源の黒→ボックス→1つめの3路の0。③ 1と1、3と3を、ボックスを通してつなぐ。④ 2つめの3路の0→ボックス→電灯の中心側。'];
const ch5 = {
  trav() {
    const parts = place3([{ id: 'A', type: 'ac' }, LAMP3(), ...S3()]);
    const [pw, ld] = shuffle(['s1', 's2']), all = sol3(pw, ld, false);
    const fixed = [all[0], all[3], all[4]].map(w => Object.assign(w, { fixed: true }));
    return mk({ title: '渡り線をつなごう', text: '1階でも2階でも、階段の電灯を点けたり消したりできるように、3路スイッチどうしを渡り線でつなごう（2本）。', parts, wires: fixed,
      goal: { R1: 'x:s1,s2' }, rules: true, colors: true, solution: [all[1], all[2]],
      hints: ['3路スイッチの「1」と「3」が、スイッチどうしをつなぐ所です。', '1階の3路の1と2階の3路の1、1階の3路の3と2階の3路の3を、赤（白以外）の線でつなぎます。'] });
  },
  full() {
    const parts = place3([{ id: 'A', type: 'ac' }, LAMP3(), ...S3()]);
    const [pw, ld] = shuffle(['s1', 's2']);
    return mk({ title: '階段の電灯', text: '1階の3路と2階の3路の、どちらでも階段の電灯を点けたり消したりできるようにしよう。', parts,
      goal: { R1: 'x:s1,s2' }, rules: true, colors: true, solution: sol3(pw, ld, false), hints: hints3 });
  },
  box() {
    const parts = placeBox3([{ id: 'A', type: 'ac' }, { id: 'J', type: 'jb', name: 'ボックス' }, LAMP3(), ...S3()]);
    return mk({ title: '単線図から3路', text: '単線図のとおりに、ボックスを通して配線しよう。どちらの3路でも電灯を点けたり消したりできるように。', parts,
      goal: { R1: 'x:s1,s2' }, rules: true, colors: true, box: true, tansen: true, solution: box3Solution(parts, 's1', 's2'), hints: box3Hints });
  },
  boxOut() {
    const parts = placeBox3([{ id: 'A', type: 'ac' }, { id: 'J', type: 'jb', name: 'ボックス' }, LAMP3(), ...S3(), { id: 'O1', type: 'outlet', name: 'コンセント' }]);
    return mk({ title: '単線図から3路とコンセント', text: '3路スイッチで階段の電灯を。コンセントにはいつも電気を。', parts,
      goal: { R1: 'x:s1,s2', O1: '1' }, rules: true, colors: true, box: true, tansen: true, solution: box3Solution(parts, 's1', 's2'), hints: box3Hints });
  },
  state() {
    const parts = place3([{ id: 'A', type: 'ac' }, LAMP3(), ...S3()]);
    parts.forEach(p => { if (p.type === 'sw3') p.on = Math.random() < 0.5; });
    const cross = Math.random() < 0.4, wires = sol3('s1', 's2', cross).map(w => Object.assign(w, { fixed: true }));
    const on = Object.fromEntries(parts.filter(p => p.type === 'sw3').map(p => [p.id, p.on]));
    const lit = !!solve(parts, wires, on).lit.R1;
    const a = on.s1 ? '3' : '1', b = on.s2 ? '3' : '1';
    const mate = cross ? { 1: '3', 3: '1' }[a] : a;
    return mk({ kind: 'quiz', hide: true, title: '今、電灯は？', text: '3路スイッチのバッジ（0−1 か 0−3）と、渡り線のつながりを見て答えよう。', parts, wires, rules: true, colors: true,
      choices: ['点いている', '消えている'], answer: lit ? 0 : 1,
      explain: `1階の3路は0と${a}がつながっています。${a}から渡り線をたどると、2階の3路の${mate}へ。2階の3路は0と${b}がつながっているので、` + (lit ? '道がつながって点いています。' : `${mate}で行き止まり。点いていません。`) + 'どちらかのスイッチを切りかえると、点く・消えるが入れかわります。' });
  },
  works() {
    const parts = place3([{ id: 'A', type: 'ac' }, LAMP3(), ...S3()]);
    const v = pick(['ok', 'cross', 'zero', 'same']);
    const ws = { ok: sol3('s1', 's2', false), cross: sol3('s1', 's2', true),
      zero: [W('A.L', 's1.t1', 'k'), W('s1.c', 's2.t1', 'r'), W('s1.t3', 's2.t3', 'r'), W('s2.c', 'R1.C', 'r'), W('A.N', 'R1.W', 'w')],
      same: [W('A.L', 's1.c', 'k'), W('s1.t1', 's2.t1', 'r'), W('s1.t3', 's2.t1', 'r'), W('s2.c', 'R1.C', 'r'), W('A.N', 'R1.W', 'w')] }[v];
    ws.forEach(w => w.fixed = true);
    const ok = check(parts, ws, { R1: 'x:s1,s2' }, false).ok;
    const ex = { ok: '1と1、3と3が渡り線でつながっているので、どちらのスイッチを切りかえても、点く・消えるが入れかわります。',
      cross: '1と3を入れかえてつないでいますが、それでも働きます。渡り線は2本とも「スイッチどうし」をつないでいるので、点く向きが逆になるだけです。',
      zero: '電源の黒が「0」ではなく「1」に来ています。0は電源か電灯への線をつなぐ所。これでは1階の3路を「0−3」にすると、2階の3路をどちらに倒しても点きません。',
      same: '渡り線が2本とも2階の3路の「1」に集まっています。2階の3路を「0−3」にすると、どちらからも電気が来ません。1と1、3と3に分けてつなぎます。' }[v];
    return mk({ kind: 'quiz', hide: true, title: 'この配線は働く？', text: 'この配線で、1階でも2階でも、電灯を点けたり消したりできるかな。', parts, wires: ws, rules: true, colors: true,
      choices: ['できる', 'できない'], answer: ok ? 0 : 1, explain: ex });
  },
  terms() {
    const v = Math.random() < 0.5 ? 0 : 1;
    return mk({ kind: 'quiz', title: '3路スイッチの端子', text: v ? '3路スイッチの「1」と「3」の端子には、何をつなぐ？' : '3路スイッチの「0」の端子には、何をつなぐ？',
      parts: place3([{ id: 'A', type: 'ac' }, LAMP3(), ...S3()]), wires: [], colors: true,
      choices: ['電源からの黒、または電灯への帰り線', 'もう1つの3路スイッチへの渡り線', '電源からの白'], answer: v,
      explain: '「0」は、レバーで1か3に切りかわる、まん中の端子。電源の黒か、電灯へ行く帰り線をつなぎます。「1」と「3」は、3路スイッチどうしをつなぐ渡り線の端子です。白（もどる側）は電灯のWへ行くので、3路スイッチにはつなぎません。', goal: {} });
  }
};

// ---------- 第6章 分電盤（回路を分ける・ブレーカー） ----------
export const PANEL = { x: 8, y: 8, w: 344, h: 152 };
export const panelParts = (n = 2) => [{ id: 'A', type: 'ac', x: 80, y: 98, hideTerms: true },
  ...[1, 2].slice(0, n).map(k => ({ id: 'B' + k, type: 'brk', name: '回路' + k, x: k === 1 ? 205 : 300, y: 100, on: true }))];
const ROOM_SLOTS = [[100, 245], [262, 245], [100, 370], [262, 370]];
function placeRoom(devs) { const sl = shuffle(ROOM_SLOTS); devs.forEach((p, i) => { [p.x, p.y] = sl[i]; }); return devs; }
// 例の消費電力（製品によってちがう）
export const APPLIANCES = [['ドライヤー', 1200], ['電子レンジ', 1000], ['電気ケトル', 1250], ['炊飯器', 1300], ['そうじ機', 1000], ['アイロン', 1200],
  ['こたつ', 600], ['テレビ', 150], ['冷蔵庫', 250], ['パソコン', 100], ['照明', 60], ['せんぷう機', 40]];
const circ = (k) => 'B' + k;
const lampSol = (k, sw, lamp) => [W(circ(k) + '.Lo', sw + '.a', 'k'), W(sw + '.b', lamp + '.C', 'r'), W(circ(k) + '.No', lamp + '.W', 'w')];
const outSol = (k, o) => [W(circ(k) + '.Lo', o + '.L', 'k'), W(circ(k) + '.No', o + '.W', 'w')];
const panelHints = (parts) => {
  const lamp = parts.some(p => p.type === 'lamp'), out = parts.some(p => p.type === 'outlet');
  return ['どの部屋の線も、分電盤のブレーカーの下の端子（黒・白）から出します。どの回路から出すかは、問題に書いてある番号のとおりに。',
    [lamp ? 'ブレーカーの黒→スイッチ→電灯の中心側（帰り線）、ブレーカーの白→電灯のW。' : '', out ? 'コンセントは、ブレーカーの黒と白から直接つなぎます。' : ''].join('')];
};
const pmk = (o) => mk(Object.assign({ panel: PANEL, rules: true, colors: true, hints: panelHints(o.parts || []) }, o));
const ch6 = {
  lamp() {
    const k = 1 + (Math.random() * 2 | 0);
    const parts = [...panelParts(), ...placeRoom([{ id: 'R1', type: 'lamp', name: '居間の電灯' }, { id: 's1', type: 'switch', name: '居間のスイッチ' }])];
    return pmk({ title: `回路${k}から居間へ`, text: `居間の電灯とスイッチを、分電盤の【回路${k}】のブレーカーから配線しよう。`, parts, goal: { R1: `${circ(k)}&&s1` }, solution: lampSol(k, 's1', 'R1') });
  },
  room2() {
    const [a, b] = shuffle([1, 2]);
    const parts = [...panelParts(), ...placeRoom([{ id: 'R1', type: 'lamp', name: '居間の電灯' }, { id: 's1', type: 'switch', name: '居間のスイッチ' }, { id: 'O1', type: 'outlet', name: '台所のコンセント' }])];
    return pmk({ title: '部屋ごとに回路を分ける', text: `居間（電灯とスイッチ）は【回路${a}】、台所のコンセントは【回路${b}】から配線しよう。`, parts,
      goal: { R1: `${circ(a)}&&s1`, O1: circ(b) }, solution: [...lampSol(a, 's1', 'R1'), ...outSol(b, 'O1')] });
  },
  outlets() {
    const k = 1 + (Math.random() * 2 | 0);
    const parts = [...panelParts(), ...placeRoom([{ id: 'O1', type: 'outlet', name: '台所のコンセント1' }, { id: 'O2', type: 'outlet', name: '台所のコンセント2' }])];
    return pmk({ title: 'コンセント2つ', text: `台所のコンセント2つを、【回路${k}】から配線しよう（1つの回路で、2か所に分けます）。`, parts,
      goal: { O1: circ(k), O2: circ(k) }, solution: [...outSol(k, 'O1'), ...outSol(k, 'O2')] });
  },
  amps() {
    const n = 2 + (Math.random() * 2 | 0), list = shuffle(APPLIANCES).slice(0, n);
    const w = list.reduce((a, x) => a + x[1], 0), A = w / 100, over = A > 20;
    return mk({ kind: 'quiz', noBoard: true, title: 'ブレーカーは落ちる？', text: `1つの回路（20Aのブレーカー）の、いくつかのコンセントに分けて、次を同時に使います。\n` + list.map(x => `・${x[0]} ${x[1]}W`).join('\n'),
      choices: ['落ちない（20A以下）', '落ちる（20Aをこえる）'], answer: over ? 1 : 0,
      explain: `電流（A）＝電力（W）÷電圧（V）。合計 ${list.map(x => x[1]).join('＋')}＝${w}W。${w}÷100＝${A}A。` + (over ? `20Aをこえるので、使い続けるとブレーカーが落ちます。使う器具を別の回路のコンセントに分けよう。` : `20A以下なので、落ちません。`), goal: {} });
  },
  amp1() {
    const [nm, w] = pick(APPLIANCES.filter(x => x[1] >= 100)), A = w / 100;
    const opts = shuffle([...new Set([A, A * 10, A / 10, A + 2, Math.max(1, A - 3)].map(x => Math.round(x * 10) / 10))]).slice(0, 4);
    if (!opts.includes(A)) opts[0] = A;
    return mk({ kind: 'quiz', noBoard: true, title: '何A流れる？', text: `${nm}（${w}W）を、100Vのコンセントで使います。流れる電流は、だいたい何A？`,
      choices: opts.map(x => x + 'A'), answer: opts.indexOf(A), explain: `電流（A）＝電力（W）÷電圧（V）。${w}÷100＝${A}A。`, goal: {} });
  },
  which() {
    const [a, b] = shuffle([1, 2]);
    const parts = [...panelParts(), ...placeRoom([{ id: 'R1', type: 'lamp', name: '居間の電灯' }, { id: 's1', type: 'switch', name: '居間のスイッチ', on: true }, { id: 'O1', type: 'outlet', name: '台所のコンセント' }])];
    const st = pick([[true, false], [false, true], [false, false]]);
    parts.find(p => p.id === 'B1').on = st[0]; parts.find(p => p.id === 'B2').on = st[1];
    const wires = [...lampSol(a, 's1', 'R1'), ...outSol(b, 'O1')].map(w => Object.assign(w, { fixed: true }));
    const on = { B1: st[0], B2: st[1], s1: true }, r = solve(parts, wires, on);
    const ans = r.lit.R1 && r.lit.O1 ? 2 : r.lit.R1 ? 0 : r.lit.O1 ? 1 : 3;
    const offs = [1, 2].filter(k => !st[k - 1]).map(k => '回路' + k).join('と');
    return mk({ kind: 'quiz', hide: true, panel: PANEL, title: 'どれが使える？', text: `${offs}のブレーカーが「切」です。居間のスイッチは「入」。使えるのはどれ？（線をたどって、どの回路につながっているか見よう）`, parts, wires, rules: true, colors: true,
      choices: ['居間の電灯だけ', '台所のコンセントだけ', '両方使える', '両方使えない'], answer: ans,
      explain: `居間の電灯は回路${a}、台所のコンセントは回路${b}につながっています。ブレーカーが「切」の回路の器具だけが止まり、ほかの回路はそのまま使えます。`, goal: {} });
  },
  trip() {
    const [a, b] = shuffle([1, 2]);
    const parts = [...panelParts(), ...placeRoom([{ id: 'R1', type: 'lamp', name: '居間の電灯' }, { id: 's1', type: 'switch', name: '居間のスイッチ', on: true }, { id: 'O1', type: 'outlet', name: '台所のコンセント' }])];
    const wires = [...lampSol(a, 's1', 'R1'), ...outSol(b, 'O1'), W('O1.L', 'O1.W', 'n')].map(w => Object.assign(w, { fixed: true }));
    return mk({ kind: 'quiz', hide: true, panel: PANEL, title: 'ショートしたら？', text: '台所のコンセントのところで、黒と白がふれてショートしました（青い線）。落ちるブレーカーはどれ？', parts, wires, rules: false, colors: true,
      choices: ['回路1だけ', '回路2だけ', '両方とも'], answer: b - 1,
      explain: `台所のコンセントは回路${b}につながっているので、落ちるのは回路${b}のブレーカーだけ。回路${a}の居間の電灯は点いたままです。回路を分けておくと、困るのは1つの部屋だけですみます。`, goal: {} });
  }
};

// ---------- 第7章 家一軒 ----------
// 部屋ごとの盤面：上に分電盤（その部屋の回路のブレーカーだけ）、まん中に部屋のボックス、まわりに器具
export const ROOMS = {
  living: { name: '居間', circuit: 1, devs: () => [{ id: 'R1', type: 'lamp', name: '居間の電灯', sw: 's1', mark: 'イ' }, { id: 's1', type: 'switch', name: '居間のスイッチ', mark: 'イ' }, { id: 'O1', type: 'outlet', name: '居間のコンセント' }],
    goal: k => ({ R1: `B${k}&&s1`, O1: `B${k}` }), text: 'スイッチで電灯を。コンセントにはいつも電気を。' },
  stairs: { name: '階段', circuit: 1, devs: () => [{ id: 'R1', type: 'lamp', name: '階段の電灯', mark: 'イ' }, { id: 's1', type: 'sw3', name: '1階の3路', mark: '3' }, { id: 's2', type: 'sw3', name: '2階の3路', mark: '3' }],
    goal: k => ({ R1: `B${k}&&x:s1,s2` }), text: '1階でも2階でも、電灯を点けたり消したりできるように（3路スイッチ）。' },
  kitchen: { name: '台所', circuit: 2, devs: () => [{ id: 'R1', type: 'lamp', name: '台所の電灯', sw: 's1', mark: 'ロ' }, { id: 's1', type: 'switch', name: '台所のスイッチ', mark: 'ロ' }, { id: 'O1', type: 'outlet', name: 'コンセント（流し）' }, { id: 'O2', type: 'outlet', name: 'コンセント（棚）' }],
    goal: k => ({ R1: `B${k}&&s1`, O1: `B${k}`, O2: `B${k}` }), text: 'スイッチで電灯を。コンセント2つにはいつも電気を。' },
  bedroom: { name: '寝室', circuit: 3, devs: () => [{ id: 'R1', type: 'lamp', name: '寝室の電灯', sw: 's1', mark: 'ハ' }, { id: 's1', type: 'switch', name: '寝室のスイッチ', mark: 'ハ' }, { id: 'O1', type: 'outlet', name: '寝室のコンセント' }],
    goal: k => ({ R1: `B${k}&&s1`, O1: `B${k}` }), text: 'スイッチで電灯を。コンセントにはいつも電気を。' }
};
export const ROOM_KEYS = ['living', 'stairs', 'kitchen', 'bedroom'];
const RSLOT = [[70, 245], [290, 245], [70, 415], [290, 415]];
const TP7 = { ac: { L: [-26, 40], N: [26, 40] }, lamp: { W: [-18, 42], C: [18, 42] }, outlet: { W: [-18, 40], L: [18, 40] }, switch: { a: [-50, 0], b: [50, 0] },
  sw3: { c: [-50, 4], t1: [50, -14], t3: [50, 22] }, brk: { Lo: [-16, 50], No: [16, 50] } };
// ボックスを通す正しい配線（電源の白・黒、スイッチごとの帰り線、3路の渡り線）。ボックスの点は線が短くなるように選ぶ
export function roomSolution(parts) {
  const P = id => parts.find(p => p.id === id), B = parts.find(p => p.type === 'brk'), J = P('J');
  const pos = t => { const [id, k] = t.split('.'), p = P(id), d = (TP7[p.type] || {})[k] || [0, 0]; return [p.x + (p.flip ? -d[0] : d[0]), p.y + d[1]]; };
  const lamps = parts.filter(p => p.type === 'lamp'), outs = parts.filter(p => p.type === 'outlet'), sws = parts.filter(p => p.type === 'switch'), s3 = parts.filter(p => p.type === 'sw3');
  const groups = [
    { c: 'w', ts: [B.id + '.No', ...lamps.map(p => p.id + '.W'), ...outs.map(p => p.id + '.W')] },
    { c: 'k', ts: [B.id + '.Lo', ...sws.map(p => p.id + '.a'), ...(s3.length ? [s3[0].id + '.c'] : []), ...outs.map(p => p.id + '.L')] },
    ...sws.map(p => ({ c: 'r', ts: [p.id + '.b', ...lamps.filter(q => q.sw === p.id).map(q => q.id + '.C')] }))];
  if (s3.length) groups.push({ c: 'r', ts: [s3[0].id + '.t1', s3[1].id + '.t1'] }, { c: 'r', ts: [s3[0].id + '.t3', s3[1].id + '.t3'] }, { c: 'r', ts: [s3[1].id + '.c', ...lamps.filter(q => !q.sw).map(q => q.id + '.C')] });
  const keys = Object.keys(JB);
  const cost = (g, k) => g.ts.reduce((a, t) => { const [x, y] = pos(t); return a + Math.hypot(x - J.x - JB[k][0], y - J.y - JB[k][1]); }, 0);
  let best = null;
  const go = (i, used, sum, pick) => {
    if (best && sum >= best.sum) return;
    if (i === groups.length) { best = { sum, pick: pick.slice() }; return; }
    keys.forEach(k => { if (!used.has(k)) { used.add(k); pick.push(k); go(i + 1, used, sum + cost(groups[i], k), pick); pick.pop(); used.delete(k); } });
  };
  go(0, new Set(), 0, []);
  const out = [];
  groups.forEach((g, i) => g.ts.forEach(t => out.push(Object.assign(W(t, 'J.' + best.pick[i], g.c), t.startsWith(B.id + '.') ? { fixed: true } : {}))));
  return out;
}
export function roomProb(key) {
  const R = ROOMS[key], k = R.circuit;
  const devs = R.devs(), s3 = devs.filter(p => p.type === 'sw3'), rest = devs.filter(p => p.type !== 'sw3');
  if (s3.length) { face(s3, 70, 290, 415); const top = shuffle([0, 1]); rest.forEach((p, i) => { [p.x, p.y] = RSLOT[top[i]]; }); }
  else { const sl = shuffle(RSLOT); rest.forEach((p, i) => { [p.x, p.y] = sl[i]; }); }
  const parts = [{ id: 'A', type: 'ac', x: 80, y: 98, hideTerms: true }, { id: 'B' + k, type: 'brk', name: '回路' + k, x: 290, y: 100, on: true },
    { id: 'J', type: 'jb', name: 'ボックス', x: 180, y: 330 }, ...devs];
  const all = roomSolution(parts);
  return mk({ room: key, title: `${R.name}（回路${k}）`, text: `分電盤の回路${k}から、${R.name}のボックスまで線が来ています（黒と白）。${R.text}どの線もボックスを通そう。`,
    parts, wires: all.filter(w => w.fixed), solution: all.filter(w => !w.fixed), goal: R.goal(k), rules: true, colors: true, box: true, panel: { x: 8, y: 8, w: 344, h: 152 },
    hints: [`ボックスには、分電盤から黒と白が来ています。① 白をボックスから電灯${rest.some(p => p.type === 'outlet') ? '・コンセント' : ''}のWへ。② 黒をボックスから${s3.length ? '片方の3路の0' : 'スイッチ'}${rest.some(p => p.type === 'outlet') ? 'とコンセント' : ''}へ。`,
      s3.length ? '③ 渡り線：3路の1と1、3と3をボックスを通してつなぐ。④ 帰り線：もう片方の3路の0→ボックス→電灯の中心側。' : '③ 帰り線：スイッチのもう片方→ボックス→電灯の中心側。'] });
}
const ch7 = {
  living: () => roomProb('living'), stairs: () => roomProb('stairs'), kitchen: () => roomProb('kitchen'), bedroom: () => roomProb('bedroom'),
  rooms() {
    const k = 1 + (Math.random() * 3 | 0);
    const opts = ['居間と階段', '台所だけ', '寝室だけ', '家じゅう全部'];
    return mk({ kind: 'quiz', noBoard: true, plan: true, title: 'どの部屋が止まる？', text: `家の図を見よう。回路${k}のブレーカーを切ると、電気が止まる部屋は？`,
      choices: opts, answer: k - 1, explain: `回路${k}につながっているのは${opts[k - 1]}。ブレーカーを切ると、その回路の部屋だけ止まります。家じゅう全部を止めるのは、主幹のブレーカーです。`, goal: {} });
  }
};

// ---------- 第8章 テスターと検電器 ----------
// 分電盤（回路1だけ）＋電灯・スイッチ・コンセント。線は最初からつながっている
function base8(opt = {}) {
  const parts = [...panelParts(1).map(p => p.type === 'brk' ? Object.assign(p, { x: 290 }) : p),
    ...placeRoom([{ id: 'R1', type: 'lamp', name: '電灯' }, { id: 's1', type: 'switch', name: 'スイッチ', on: opt.sw ?? Math.random() < 0.5 }, { id: 'O1', type: 'outlet', name: 'コンセント' }])];
  if (opt.off) parts.find(p => p.id === 'B1').on = false;
  const wires = [...lampSol(1, 's1', 'R1'), ...outSol(1, 'O1')].map(w => Object.assign(w, { fixed: true }));
  return { parts, wires };
}
const stOf = parts => Object.fromEntries(parts.filter(p => p.type === 'switch' || p.type === 'brk').map(p => [p.id, !!p.on]));
const TNAME = { 'R1.W': '電灯のW', 'R1.C': '電灯の中心側', 's1.a': 'スイッチの黒の側', 's1.b': 'スイッチの電灯の側', 'O1.W': 'コンセントのW', 'O1.L': 'コンセントの黒の側', 'B1.Lo': 'ブレーカーの黒', 'B1.No': 'ブレーカーの白' };
const WNAME = ['黒：ブレーカー→スイッチ', '帰り線：スイッチ→電灯', '白：ブレーカー→電灯', '黒：ブレーカー→コンセント', '白：ブレーカー→コンセント'];
const swWord = (parts) => parts.find(p => p.id === 's1').on ? '「入」' : '「切」';
const ch8 = {
  pen() {
    const b = base8(), t = pick(Object.keys(TNAME)), r = solve(b.parts, b.wires, stOf(b.parts)), lit = penLit(r, t);
    const grpN = ['R1.W', 'O1.W', 'B1.No'].includes(t);
    const why = lit ? 'この端子は、電源の黒（非接地側）とつながっていて電気が来ているので、検電器が光ります。'
      : grpN ? 'この端子は白（接地側）につながっています。白は大地との間の電圧がほぼ0Vなので、検電器は光りません。'
        : `スイッチが${swWord(b.parts)}で、ここまで黒の電気が来ていません（電灯を通って白とつながっているだけ）。だから光りません。`;
    return mk({ kind: 'quiz', hide: true, panel: PANEL, title: '検電器は光る？', text: `スイッチは${swWord(b.parts)}です。青い丸の端子（${TNAME[t]}）に検電器を当てると、光るかな。`, ...b,
      marks: [{ t, cls: 'pick', label: 'ここ' }], meterAfter: ['pen', 'volt'], choices: ['光る', '光らない'], answer: lit ? 0 : 1, explain: why, goal: {} });
  },
  volt() {
    const b = base8(), r = solve(b.parts, b.wires, stOf(b.parts));
    const [a, c] = pick([['O1.L', 'O1.W'], ['R1.C', 'R1.W'], ['s1.a', 's1.b'], ['B1.Lo', 'B1.No'], ['s1.a', 'R1.W'], ['O1.W', 'R1.W'], ['s1.b', 'O1.L']]);
    const v = volts(r, a, c), la = penLit(r, a), lc = penLit(r, c);
    const why = v ? `${TNAME[a]}${la ? 'には電気が来ていて' : 'は白の側で'}、${TNAME[c]}${lc ? 'には電気が来ています' : 'は白の側です'}。差があるので100Vを示します。`
      : `${TNAME[a]}と${TNAME[c]}は、${la ? '両方とも電気が来ている側（黒の側）' : '両方とも白の側（または電気が来ていない）'}。差がないので0Vです。`;
    return mk({ kind: 'quiz', hide: true, panel: PANEL, title: 'テスターは何V？', text: `スイッチは${swWord(b.parts)}です。テスターの赤い棒を${TNAME[a]}、黒い棒を${TNAME[c]}に当てると、何Vを示すかな。`, ...b,
      marks: [{ t: a, cls: 'red', label: '赤' }, { t: c, cls: 'black', label: '黒' }], meterAfter: ['volt', 'pen'], choices: ['約100V', '0V'], answer: v ? 0 : 1,
      explain: why + (a === 's1.a' && c === 's1.b' ? ' 切れているスイッチの両側には100Vがかかります。入っていれば0Vです。' : ''), goal: {} });
  },
  cont() {
    const b = base8({ off: true });
    const brk = Math.random() < 0.35 ? pick(b.wires) : null; if (brk) brk.broken = true;
    const [a, c] = pick([['s1.a', 's1.b'], ['B1.Lo', 's1.a'], ['s1.b', 'R1.C'], ['B1.No', 'R1.W'], ['R1.C', 'R1.W'], ['B1.Lo', 'O1.L'], ['B1.No', 'O1.W']]);
    const res = continuity(b.parts, b.wires, stOf(b.parts), a, c), ans = { wire: 0, none: 1, load: 2 }[res];
    const why = { wire: '線（と入っているスイッチ）だけで、ひと続きにつながっています。だからピーと鳴ります。',
      none: (b.wires.some(w => w.broken && [w.a, w.b].every(x => [a, c].includes(x))) ? '線が切れている（×の所）ので、' : '線でも器具でもつながっていないので、') + '鳴りません（導通なし）。' + (a === 's1.a' && c === 's1.b' ? 'スイッチが「切」だと、両側はつながっていません。' : ''),
      load: '電灯（フィラメント）を通ってつながっています。器具の抵抗があるので、0Ωにはなりません。' }[res];
    return mk({ kind: 'quiz', hide: true, panel: PANEL, title: '導通はある？', text: `ブレーカーを切ってから、テスターの導通で${TNAME[a]}と${TNAME[c]}の間を測ります。スイッチは${swWord(b.parts)}。${brk ? '×の線は切れています。' : ''}`, ...b,
      marks: [{ t: a, cls: 'red', label: '赤' }, { t: c, cls: 'black', label: '黒' }], meterAfter: ['cont'], choices: ['ピー（0Ω、線でつながる）', '鳴らない（つながっていない）', '器具を通ってつながる（抵抗あり）'], answer: ans, explain: why, goal: {} });
  },
  findBreak() {
    const b = base8({ sw: true }), k = Math.random() * 5 | 0;
    b.wires[k].broken = true; b.wires[k].hideBreak = true;
    const lampDead = k < 3;
    return mk({ kind: 'quiz', panel: PANEL, meter: ['pen', 'volt'], title: '切れている線はどれ？', text: `スイッチは「入」なのに、${lampDead ? '電灯が点きません' : 'コンセントに差した器具が動きません（器具は差したまま）'}。線が1本、見えない所で切れています。検電器やテスターで端子を測って、切れている線を見つけよう。`, ...b,
      choices: lampDead ? WNAME.slice(0, 3) : WNAME.slice(3), answer: lampDead ? k : k - 3,
      explain: ['ブレーカーの黒は光るのに、スイッチの黒の側が光らない → その間の黒い線が切れています。', 'スイッチの電灯の側は光るのに、電灯の中心側が光らない → 帰り線が切れています。',
        '電灯の中心側も、白のはずのWも光る → 電灯の先の白い線が切れていて、白（0V）にもどれません。', 'ブレーカーの黒は光るのに、コンセントの黒の側が光らない → 黒い線が切れています。',
        'コンセントの黒の側もWも光る（差した器具を通って黒とつながる。黒の側とWの間は0V） → 白い線が切れていて、白にもどれません。'][k], goal: {} });
  },
  tools() {
    const q = pick([
      ['電気が来ているか（黒の側か）を、さっと確かめる道具は？', ['検電器', 'テスターの導通', 'ペンチ'], 0, '検電器は、当てるだけで電気が来ているか（非接地側か）がわかります。白（接地側）では光りません。'],
      ['導通（線がつながっているか）を測るとき、電源は？', ['切ってから測る', '入れたまま測る'], 0, '導通は、テスターから小さな電気を流して調べます。電源が入っていると正しく測れず、テスターをこわしたり危険だったりします。ブレーカーを切ってから測ります。'],
      ['コンセントの2つの穴の間をテスターの電圧で測ると？', ['約100V', '0V', '約1.5V'], 0, '家のコンセントは約100V。片方は黒（電気が来ている）、もう片方は白（接地側）です。'],
      ['検電器を、コンセントのW（白の側）に当てると？', ['光らない', '光る'], 0, 'Wは白（接地側）。大地との間の電圧がほぼ0Vなので光りません。長い方の穴がWです。'],
      ['スイッチを「切」にして、スイッチの両側の電圧を測ると？', ['約100V', '0V'], 0, '片側は電源の黒（電気が来ている）、もう片側は電灯を通って白とつながっています。切れ目の両側に100Vがかかります。']]);
    return mk({ kind: 'quiz', noBoard: true, title: '測る道具の使い方', text: q[0], choices: q[1], answer: q[2], explain: q[3], goal: {} });
  }
};

// ---------- 第9章 故障診断 ----------
// 原因の一覧（選ぶ答え）
export const CAUSES = {
  bulb: '電球が切れている', trip: 'ブレーカーが落ちている（使いすぎ）', black: '黒の線が切れている（ブレーカー→スイッチ）', ret: '帰り線が切れている（スイッチ→電灯）',
  white: '白の線が切れている（ブレーカー→電灯のW）', sw: 'スイッチがこわれている（入れてもつながらない）', outK: 'コンセントへの黒の線が切れている', outW: 'コンセントへの白の線が切れている',
  swWhite: 'スイッチが白の側に入っている（配線まちがい）', jb: 'ボックスの中のつなぎ目がゆるんでいる（電灯への線）', sw3: '3路スイッチの「0」と「1」のつなぎまちがい'
};
// 症状（🔍でさがす）。words：この症状に当たることば（ゆれも入れる）
export const SYMPTOMS = [
  { id: 'lampDead', title: 'スイッチを入れても電灯が点かない', story: 'スイッチを入れても、部屋の電灯が点きません。コンセントは使えます。',
    words: ['電灯', '照明', 'ライト', 'あかり', '明かり', '電球', '電気', '蛍光灯', 'シーリング', 'つかない', '点かない', '付かない', '点灯しない', 'つきません', '点きません', '暗い', '消えた', '光らない', '入れても', 'でんき', 'でんとう', 'しょうめい', 'でんきゅう', 'くらい', 'きえた', '球切れ', 'たまぎれ', '切れ', 'こわれ', '壊れ', '故障', 'こしょう'],
    guide: ['スイッチを「入」にして、ほかの部屋や同じ部屋のコンセントが使えるか見る（ブレーカーは大丈夫か）', '電灯の両側（Wと中心側）の電圧を測る。100Vなら電球があやしい', '0Vなら、電源の側から順に検電器を当てて、どこまで電気が来ているかたどる（ブレーカー→スイッチ→電灯）', '電気が来ている所と来ていない所の間が、切れている所'],
    faults: ['bulb', 'black', 'ret', 'white', 'sw', 'jb'] },
  { id: 'outletDead', title: 'コンセントが使えない', story: '部屋のコンセントに差しても、何も動きません。電灯は点きます。',
    words: ['コンセント', '差込', '差し込み', 'プラグ', '使えない', 'つかえない', '動かない', '電気が来ない', 'こない', '来ない', '充電できない', 'うごかない', 'さしこみ', 'テレビがつかない', 'テレビ', '冷蔵庫', 'れいぞうこ', '家電', '器具', 'ドライヤー'],
    guide: ['同じ部屋の電灯が点くか見る（点くならブレーカーは大丈夫）', 'コンセントの2つの端子の間の電圧を測る。0Vならコンセントまでの線があやしい', '器具を差したまま、検電器を黒の側とWに当てる。黒の側が光らない→黒の線、Wも光る→白の線が切れている（器具を抜くとWは光らない）'],
    faults: ['outK', 'outW'] },
  { id: 'roomDead', title: '部屋の電気が全部止まった', story: 'ドライヤーと電子レンジを同時に使ったら、急に部屋の電灯もコンセントも使えなくなりました。',
    words: ['全部', 'ぜんぶ', '全部消えた', '全部止まった', 'ぜんぶきえた', '部屋', '止まった', '停電', '真っ暗', 'まっくら', 'ブレーカー', '落ちた', '落ちる', '切れた', '飛んだ', '使いすぎ', 'ドライヤー', 'レンジ', 'へや', 'おちた', 'ていでん'],
    guide: ['分電盤を見て、落ちているブレーカーがないか確かめる', '使いすぎなら、使う器具をへらすか別の回路に分けてから、ブレーカーを入れなおす', '入れてもすぐ落ちるなら、ショートのおそれ。器具や配線を調べる'],
    faults: ['trip'] },
  { id: 'penOnOff', title: 'スイッチを切っても電灯に電気が来ている', story: '電球を替えようとしてスイッチを切り、念のため検電器を電灯の金具に当てたら、光りました。',
    words: ['検電器', '切っても', '切ったのに', '光る', '光った', '感電', 'ビリ', 'びりっと', 'しびれ', '電気が来ている', '受金', '口金', 'けんでんき', 'かんでん'],
    guide: ['スイッチを「切」にして、電灯の中心側とWに検電器を当てる', '切っているのに光るなら、スイッチが白（接地側）に入っている配線まちがい', 'スイッチは黒の側へ、電灯のWには白へつなぎなおす（必ず電源を切って）'],
    faults: ['swWhite'] },
  { id: 'threeWay', title: '階段の電灯が片方のスイッチでしか切りかわらない', story: '階段の電灯が、1階のスイッチの向きによっては、2階のスイッチで点けたり消したりできません。',
    words: ['3路', '三路', '階段', '片方', '2階', '1階', '上と下', '切りかわらない', '効かない', 'きかない', 'かいだん', 'さんろ', '電気', 'でんき', '切り替わらない', 'つかない', '片側'],
    guide: ['3路スイッチの「0」に何がつながっているか見る（0は電源の黒か、電灯への帰り線）', '「1」と「3」は渡り線（スイッチどうし）', '0と1（または3）を取りちがえていないか'],
    faults: ['sw3'] }
];
const FAULT_SYM = { bulb: 'lampDead', black: 'lampDead', ret: 'lampDead', white: 'lampDead', sw: 'lampDead', jb: 'lampDead', outK: 'outletDead', outW: 'outletDead', trip: 'roomDead', swWhite: 'penOnOff', sw3: 'threeWay' };
const FIX = { bulb: 'スイッチを切ってから、電球を新しいものに替えます。', trip: '使いすぎの器具をへらす（別の回路のコンセントへ分ける）。それからブレーカーを入れなおします。', black: 'ブレーカーを切り、検電器で電気が来ていないことを確かめてから、黒の線をつなぎなおします。',
  ret: 'ブレーカーを切ってから、帰り線をつなぎなおします。', white: 'ブレーカーを切ってから、白の線をつなぎなおします。', sw: 'ブレーカーを切ってから、スイッチを新しいものに替えます。',
  outK: 'ブレーカーを切ってから、コンセントへの黒の線をつなぎなおします。', outW: 'ブレーカーを切ってから、コンセントへの白の線をつなぎなおします。',
  swWhite: 'ブレーカーを切ってから、スイッチを黒の側に、電灯のWに白が来るようにつなぎなおします。', jb: 'ブレーカーを切ってから、ボックスのつなぎ目を、決まった部品（差込形コネクタやリングスリーブ）でつなぎなおします。',
  sw3: 'ブレーカーを切ってから、電源の黒を3路スイッチの「0」に、渡り線を「1」と「3」につなぎなおします。' };
// お手本の調べ方（[やること, 分]）
const BEST = {
  bulb: [['スイッチを「入」にする', 0], ['テスター（電圧）：電灯のWと中心側 → 100V（電灯までは電気が来ている）', 2], ['電球を替えてみる → 点いた', 3]],
  trip: [['分電盤を見る → 回路1のブレーカーが「落ちた」', 0]],
  black: [['スイッチを「入」にする', 0], ['検電器：スイッチの黒の側 → 光らない', 1], ['検電器：ブレーカーの黒 → 光る（この間の黒の線が切れている）', 1]],
  ret: [['スイッチを「入」にする', 0], ['検電器：スイッチの電灯の側 → 光る', 1], ['検電器：電灯の中心側 → 光らない（この間の帰り線が切れている）', 1]],
  white: [['スイッチを「入」にする', 0], ['検電器：電灯のW → 白なのに光る（電球を通って黒とつながり、白にもどれない）', 1]],
  sw: [['スイッチを「入」にする', 0], ['テスター（電圧）：スイッチの両側 → 「入」なのに100V（中がつながっていない）', 2]],
  outK: [['検電器：コンセントの黒の側 → 光らない', 1], ['検電器：ブレーカーの黒 → 光る（この間の黒の線が切れている）', 1]],
  outW: [['検電器：コンセントのW（器具は差したまま） → 白なのに光る（器具を通って黒とつながり、白にもどれない）', 1]],
  swWhite: [['スイッチを「切」にする', 0], ['検電器：電灯の中心側 → 切っているのに光る', 1], ['線を見る：スイッチに白がつながっている', 0]],
  jb: [['スイッチを「入」にする', 0], ['検電器：ボックスの帰り線の点 → 光る', 1], ['検電器：電灯の中心側 → 光らない（ボックスから電灯の間）', 1]],
  sw3: [['線を見る：電源の黒が1階の3路の「1」に来ている（「0」には電源か電灯への線）', 0], ['スイッチを切りかえて確かめる', 0]]
};
const HINTS = {
  lampDead: ['まず、電灯のところまで電気が来ているか。スイッチを「入」にして、電灯のWと中心側の間の電圧を測ろう。', '電源の側から順に、検電器を当ててたどろう（ブレーカーの黒 → スイッチの両側 → 電灯の中心側 → 電灯のW）。光る所と光らない所の間が、切れている所。スイッチを「入」のまま、白の側（W）なのに光るなら、電球を通って黒とつながっていて、白の線が切れている。'],
  outletDead: ['コンセントの2つの端子に、検電器を1つずつ当ててみよう。', '黒の側が光らないなら黒の線。器具を差したままWに当てて光るなら（白なのに！）、器具を通って黒とつながっていて、白の線が切れている（器具を抜くと、Wは光りません）。'],
  roomDead: ['分電盤のブレーカーを見てみよう。', 'ブレーカーが「落ちた」になっている。何をしたあとに落ちたかな（お客さんの話）。'],
  penOnOff: ['スイッチを「切」にして、電灯の中心側とWに検電器を当ててみよう。', 'スイッチにつながっている線の色を見よう。スイッチは黒の側に入れるはず。'],
  threeWay: ['3路スイッチの「0」「1」「3」に、それぞれ何がつながっているか見よう。', '「0」は電源の黒か電灯への線、「1」「3」は渡り線。電源の黒はどこに来ている？']
};
function diag(fault) {
  const sym = SYMPTOMS.find(x => x.id === FAULT_SYM[fault]);
  let parts, wires, panel = PANEL;
  if (fault === 'sw3') {
    parts = place3([{ id: 'A', type: 'ac' }, LAMP3(), ...S3()]);
    wires = [W('A.L', 's1.t1', 'k'), W('s1.c', 's2.t1', 'r'), W('s1.t3', 's2.t3', 'r'), W('s2.c', 'R1.C', 'r'), W('A.N', 'R1.W', 'w')].map(w => Object.assign(w, { fixed: true }));
    panel = null;
  } else if (fault === 'jb') {
    const p = roomProb('living'); parts = p.parts; wires = p.wires.concat(p.solution).map(w => Object.assign(w, { fixed: true }));
    const w = wires.find(x => x.b === 'R1.C' || x.a === 'R1.C'); w.broken = true; w.hideBreak = true;
    parts.find(q => q.id === 's1').on = false;
  } else if (fault === 'swWhite') {
    parts = base8({ sw: true }).parts;
    wires = [W('B1.No', 's1.a', 'w'), W('s1.b', 'R1.W', 'r'), W('B1.Lo', 'R1.C', 'k'), ...outSol(1, 'O1')].map(w => Object.assign(w, { fixed: true }));
  } else {
    const b = base8({ sw: false }); parts = b.parts; wires = b.wires;
    const k = { black: 0, ret: 1, white: 2, outK: 3, outW: 4 }[fault];
    if (k != null) Object.assign(wires[k], { broken: true, hideBreak: true });
    if (fault === 'bulb') Object.assign(parts.find(q => q.id === 'R1'), { dead: true, hideDead: true });
    if (fault === 'sw') parts.find(q => q.id === 's1').broken = true;
    if (fault === 'trip') Object.assign(parts.find(q => q.id === 'B1'), { on: false, trip: true, over: true });
    if (fault === 'outK' || fault === 'outW') parts.find(q => q.id === 's1').on = true;
  }
  const causes = shuffle({ jb: ['bulb', 'jb', 'black', 'sw', 'trip'], outK: ['outK', 'outW', 'trip'], outW: ['outK', 'outW', 'trip'], trip: ['trip', 'bulb', 'black', 'sw', 'outK'],
    swWhite: ['swWhite', 'white', 'bulb', 'sw'], sw3: ['sw3', 'bulb', 'sw', 'trip'] }[fault] || ['bulb', 'black', 'ret', 'white', 'sw', 'trip']);
  return mk(Object.assign({ kind: 'diag', fault, sym: sym.id, title: sym.title, text: sym.story, parts, wires, panel, rules: false, colors: true, meter: ['pen', 'volt', 'cont'],
    causes, answer: fault, hints: [...HINTS[sym.id], '答え：' + CAUSES[fault]], fix: FIX[fault], best: BEST[fault], goal: {} }, fault === 'sw3' ? { meter: ['pen', 'volt'] } : {}));
}
export const diagFor = (fault) => diag(fault);
export const FAULTS = Object.keys(FAULT_SYM);
const ch9 = {
  lamp: () => diag(pick(['bulb', 'black', 'ret', 'white', 'sw', 'jb'])),
  outlet: () => diag(pick(['outK', 'outW'])),
  room: () => diag('trip'),
  pen: () => diag('swWhite'),
  three: () => diag('sw3'),
  any: () => diag(pick(Object.keys(FAULT_SYM)))
};

export const CHAPTERS = [
  { no: 1, title: '電気の輪', sub: '電池と豆電球', gens: ch1, practice: ['build1', 'build1b', 'build2', 'quiz', 'build1', 'quiz'], test: ['build1', 'build2', 'quiz', 'quiz', 'build1b'] },
  { no: 2, title: 'スイッチ', sub: '輪を切ったりつないだり', gens: ch2, practice: ['one', 'quiz', 'both', 'each', 'and', 'or', 'quiz'], test: ['one', 'both', 'each', 'quiz', 'or'] },
  { no: 3, title: '家の電気 100V', sub: '黒で行って白でもどる', gens: ch3, practice: ['outlet', 'lamp', 'quiz', 'room', 'two1', 'quiz', 'two2'], test: ['lamp', 'room', 'quiz', 'two2', 'quiz'] },
  { no: 4, title: '部屋の配線', sub: '単線図を見て、ボックスでつなぐ', gens: ch4, practice: ['one', 'order', 'outlet', 'count', 'two1', 'two2', 'order', 'full', 'count'], test: ['outlet', 'order', 'two1', 'count', 'two2'] },
  { no: 5, title: '3路スイッチ', sub: '階段の上と下で切りかえる', gens: ch5, practice: ['trav', 'terms', 'state', 'full', 'works', 'trav', 'state', 'box', 'works', 'full', 'boxOut'], test: ['trav', 'state', 'full', 'works', 'box'] },
  { no: 6, title: '分電盤', sub: '部屋ごとに回路を分ける', gens: ch6, practice: ['lamp', 'amp1', 'which', 'outlets', 'amps', 'room2', 'trip', 'amps', 'lamp', 'which', 'room2'], test: ['lamp', 'amps', 'which', 'room2', 'trip'] },
  { no: 7, title: '家一軒', sub: '部屋ごとに配線して、家じゅうを点ける', gens: ch7, house: true, practice: ['living', 'rooms', 'bedroom', 'kitchen', 'stairs', 'rooms'], test: ['living', 'rooms', 'kitchen', 'stairs', 'bedroom'] },
  { no: 8, title: 'テスターと検電器', sub: '測って確かめる', gens: ch8, practice: ['pen', 'tools', 'volt', 'pen', 'cont', 'findBreak', 'volt', 'tools', 'cont', 'findBreak'], test: ['pen', 'volt', 'cont', 'tools', 'findBreak'] },
  { no: 9, title: '故障診断', sub: '症状から原因をさがす（🔍つき）', gens: ch9, search: true, practice: ['lamp', 'outlet', 'lamp', 'room', 'pen', 'lamp', 'three', 'any'], test: ['lamp', 'outlet', 'lamp', 'pen', 'any'] }
];

// 練習の次の問題（前と同じ配置が続かないように）
export function nextProblem(ch, i, last) {
  const C = CHAPTERS[ch - 1], name = C.practice[i % C.practice.length];
  const same = (a, b) => sig(a) === sig(b) && (a.text || '') === (b.text || '') && String(a.answer) === String(b.answer); // 故障さがしは、症状の文と原因（答え）も見る
  // さいきんの4問と同じ問題は、なるべく出さない（だめなら、1つ前と同じでなければよい）
  const key = p => sig(p) + '|' + (p.text || '') + '|' + String(p.answer), rec = (RECENT[ch] ??= []);
  let p = null;
  for (let k = 0; k < 30 && !p; k++) { const q = C.gens[name](); if (!rec.includes(key(q))) p = q; }
  for (let k = 0; k < 20 && !p; k++) { const q = C.gens[name](); if (!last || !same(q, last)) p = q; }
  if (!p) p = C.gens[name]();
  rec.push(key(p)); if (rec.length > 4) rec.shift();
  return p;
}
const RECENT = {};
export const sig = p => p.title + '|' + p.parts.map(q => q.id + q.x + ',' + q.y).join(';') + '|' + p.wires.map(w => w.a + w.b).join(';');
