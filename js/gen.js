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
const mk = (o) => Object.assign({ wires: [], rules: false, colors: false, kind: 'build' }, o);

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
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球あ' }, { id: 'L2', type: 'bulb', name: '豆電球い' }]);
    return mk({ title: '2つとも光らせよう', text: '豆電球を2つとも光らせよう。つなぎ方は1つではありません。', parts, goal: { L1: '1', L2: '1' },
      solution: [W('B.p', 'L1.a'), W('L1.b', 'L2.a'), W('L2.b', 'B.n')], hints: ['どちらの豆電球も、＋から−への輪の中に入れます。', '＋→あ→い→−のように1本道でつなぐか、あといを別々の輪にします。'] });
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
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球あ' }, { id: 'L2', type: 'bulb', name: '豆電球い' }, { id: 's1', type: 'switch', name: 'スイッチあ' }, { id: 's2', type: 'switch', name: 'スイッチい' }]);
    return mk({ title: 'それぞれのスイッチで', text: 'スイッチあで豆電球あ、スイッチいで豆電球いを、別々に点けたり消したりしよう。', parts, goal: { L1: 's1', L2: 's2' },
      solution: [W('B.p', 's1.a'), W('s1.b', 'L1.a'), W('L1.b', 'B.n'), W('B.p', 's2.a'), W('s2.b', 'L2.a'), W('L2.b', 'B.n')],
      hints: ['輪を2つ作ります。どちらの輪も、電池の＋から出て−にもどります（分かれ道）。', '＋→スイッチあ→豆電球あ→−、と、＋→スイッチい→豆電球い→−。1つの端子に線を2本つないでもかまいません。'] });
  },
  both() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球あ' }, { id: 'L2', type: 'bulb', name: '豆電球い' }, { id: 's1', type: 'switch', name: 'スイッチ' }]);
    return mk({ title: '1つのスイッチで2つとも', text: 'スイッチ1つで、豆電球を2つとも点けたり消したりしよう。', parts, goal: { L1: 's1', L2: 's1' },
      solution: [W('B.p', 's1.a'), W('s1.b', 'L1.a'), W('L1.b', 'B.n'), W('s1.b', 'L2.a'), W('L2.b', 'B.n')],
      hints: ['スイッチを、2つの豆電球の「手前」に入れます。', '＋→スイッチ→そこから豆電球あと豆電球いへ分かれて、それぞれ−へ。'] });
  },
  and() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球' }, { id: 's1', type: 'switch', name: 'スイッチあ' }, { id: 's2', type: 'switch', name: 'スイッチい' }]);
    return mk({ title: '両方入れたときだけ', text: 'スイッチあとスイッチいを、両方とも入れたときだけ光るようにしよう。', parts, goal: { L1: 's1&&s2' },
      solution: [W('B.p', 's1.a'), W('s1.b', 's2.a'), W('s2.b', 'L1.a'), W('L1.b', 'B.n')],
      hints: ['どちらか1つでも切れていたら、輪が切れるようにします。', '＋→スイッチあ→スイッチい→豆電球→−の1本道（直列）にします。'] });
  },
  or() {
    const parts = place([{ id: 'B', type: 'battery' }, { id: 'L1', type: 'bulb', name: '豆電球' }, { id: 's1', type: 'switch', name: 'スイッチあ' }, { id: 's2', type: 'switch', name: 'スイッチい' }]);
    return mk({ title: 'どちらか入れたら', text: 'スイッチあかスイッチいの、どちらか1つでも入れたら光るようにしよう。', parts, goal: { L1: 's1||s2' },
      solution: [W('B.p', 's1.a'), W('B.p', 's2.a'), W('s1.b', 'L1.a'), W('s2.b', 'L1.a'), W('L1.b', 'B.n')],
      hints: ['電気が通れる道を2本用意します（分かれ道・並列）。', 'スイッチあとスイッチいを横に並べて、どちらを通っても豆電球へ行けるようにします。'] });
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
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯イ' }, { id: 's1', type: 'switch', name: 'スイッチイ' }]);
    return mk({ title: '電灯とスイッチ', text: 'スイッチイで電灯イを点けたり消したりしよう。電線の色と、決まりにも気をつけよう。', parts, goal: { R1: 's1' }, rules: true, colors: true,
      solution: [W('A.L', 's1.a', 'k'), W('s1.b', 'R1.C', 'r'), W('A.N', 'R1.W', 'w')],
      hints: ['白は電灯の受金側（W）へ。黒はスイッチへ。スイッチから電灯へは帰り線です。', '電源の白→電灯のW（白い線）。電源の黒→スイッチ（黒い線）。スイッチのもう片方→電灯のもう1つの端子（赤い線）。'] });
  },
  outlet() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'O1', type: 'outlet', name: 'コンセント' }]);
    return mk({ title: 'コンセント', text: 'コンセントに、いつも電気が来るようにしよう。', parts, goal: { O1: '1' }, rules: true, colors: true,
      solution: [W('A.L', 'O1.L', 'k'), W('A.N', 'O1.W', 'w')], hints: ['コンセントにはスイッチがいりません。電源から直接つなぎます。', '電源の白→コンセントのW（白い線）、電源の黒→コンセントのもう片方（黒い線）。'] });
  },
  room() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯イ' }, { id: 's1', type: 'switch', name: 'スイッチイ' }, { id: 'O1', type: 'outlet', name: 'コンセント' }]);
    return mk({ title: '電灯とコンセント', text: 'スイッチイで電灯イを。コンセントにはいつも電気を。', parts, goal: { R1: 's1', O1: '1' }, rules: true, colors: true,
      solution: [W('A.L', 's1.a', 'k'), W('A.L', 'O1.L', 'k'), W('s1.b', 'R1.C', 'r'), W('A.N', 'R1.W', 'w'), W('A.N', 'O1.W', 'w')],
      hints: ['白は電灯とコンセントのWへ。黒はスイッチとコンセントへ。', '1つの端子に線を2本つないでかまいません（本物ではジョイントボックスの中でつなぎます）。'] });
  },
  two1() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯イ' }, { id: 'R2', type: 'lamp', name: '電灯イ' }, { id: 's1', type: 'switch', name: 'スイッチイ' }]);
    return mk({ title: '1つのスイッチで電灯2つ', text: 'スイッチイで、電灯イを2つとも点けたり消したりしよう。', parts, goal: { R1: 's1', R2: 's1' }, rules: true, colors: true,
      solution: [W('A.L', 's1.a', 'k'), W('s1.b', 'R1.C', 'r'), W('s1.b', 'R2.C', 'r'), W('A.N', 'R1.W', 'w'), W('A.N', 'R2.W', 'w')],
      hints: ['どちらの電灯にも、白を受金側（W）へ。', 'スイッチから出る帰り線を、2つの電灯の中心側へ分けます。'] });
  },
  two2() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯イ' }, { id: 'R2', type: 'lamp', name: '電灯ロ' }, { id: 's1', type: 'switch', name: 'スイッチイ' }, { id: 's2', type: 'switch', name: 'スイッチロ' }]);
    return mk({ title: '2つのスイッチと電灯', text: 'スイッチイで電灯イ、スイッチロで電灯ロ。同じ文字どうしが組です。', parts, goal: { R1: 's1', R2: 's2' }, rules: true, colors: true,
      solution: [W('A.L', 's1.a', 'k'), W('A.L', 's2.a', 'k'), W('s1.b', 'R1.C', 'r'), W('s2.b', 'R2.C', 'r'), W('A.N', 'R1.W', 'w'), W('A.N', 'R2.W', 'w')],
      hints: ['黒は両方のスイッチへ、白は両方の電灯のWへ。', 'スイッチイ→電灯イ、スイッチロ→電灯ロへ帰り線（赤）を引きます。'] });
  },
  quiz() {
    const parts = place([{ id: 'A', type: 'ac' }, { id: 'R1', type: 'lamp', name: '電灯イ' }, { id: 's1', type: 'switch', name: 'スイッチイ' }]);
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

export const CHAPTERS = [
  { no: 1, title: '電気の輪', sub: '電池と豆電球', gens: ch1, practice: ['build1', 'build1b', 'build2', 'quiz', 'build1', 'quiz'], test: ['build1', 'build2', 'quiz', 'quiz', 'build1b'] },
  { no: 2, title: 'スイッチ', sub: '輪を切ったりつないだり', gens: ch2, practice: ['one', 'quiz', 'both', 'each', 'and', 'or', 'quiz'], test: ['one', 'both', 'each', 'quiz', 'or'] },
  { no: 3, title: '家の電気 100V', sub: '黒で行って白でもどる', gens: ch3, practice: ['outlet', 'lamp', 'quiz', 'room', 'two1', 'quiz', 'two2'], test: ['lamp', 'room', 'quiz', 'two2', 'quiz'] }
];

// 練習の次の問題（前と同じ配置が続かないように）
export function nextProblem(ch, i, last) {
  const C = CHAPTERS[ch - 1], name = C.practice[i % C.practice.length];
  for (let k = 0; k < 20; k++) { const p = C.gens[name](); if (!last || sig(p) !== sig(last)) return p; }
  return C.gens[name]();
}
export const sig = p => p.title + '|' + p.parts.map(q => q.id + q.x + ',' + q.y).join(';') + '|' + p.wires.map(w => w.a + w.b).join(';');
