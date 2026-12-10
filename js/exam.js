// 電気工事士への道：試験形式の問題（四肢択一）。数字を変えて何回でも出す
// どの問題も、答えはここで計算して出す（tests/test_exam.mjs で別の計算と照らし合わせる）

const pick = (a) => a[Math.random() * a.length | 0];
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const r2 = (x) => Math.round(x * 100) / 100;
export const LABEL = ['イ', 'ロ', 'ハ', 'ニ'];

// 正解と、まちがえやすい答えから4つの選択肢を作る
function choices4(ans, wrongs, unit, fmt = (x) => String(r2(x))) {
  const seen = new Set([fmt(ans)]), list = [ans];
  for (const w of wrongs) { if (list.length >= 4) break; if (!(w > 0) || !isFinite(w)) continue; const k = fmt(w); if (!seen.has(k)) { seen.add(k); list.push(w); } }
  let m = 2;
  while (list.length < 4) { const w = ans * m; const k = fmt(w); if (!seen.has(k)) { seen.add(k); list.push(w); } m = m === 2 ? 0.5 : m === 0.5 ? 3 : m + 1; }
  const sorted = list.slice().sort((a, b) => a - b);
  return { choices: sorted.map(x => fmt(x) + unit), answer: sorted.indexOf(ans) };
}
const q = (o) => Object.assign({ kind: 'exam' }, o);

// ---------- 第二種 学科：電気の基礎理論（計算） ----------
const THEORY = {
  ohm() {
    const v = pick(['I', 'V', 'R']);
    if (v === 'I') {
      const R = pick([5, 10, 20, 25, 50]), I = pick([2, 4, 5, 10]), V = R * I;
      const c = choices4(I, [V * R, R / V, V / R / 10, V / R * 10], ' A');
      return q({ topic: 'ohm', text: `抵抗 ${R} Ω に ${V} V の電圧を加えたとき、流れる電流 [A] は。`, ...c,
        explain: `オームの法則 I ＝ V ÷ R。${V} ÷ ${R} ＝ ${I} A。` });
    }
    if (v === 'V') {
      const R = pick([5, 10, 20, 40]), I = pick([2, 3, 5, 10]), V = R * I;
      const c = choices4(V, [R / I, I / R, V * 2, R + I], ' V');
      return q({ topic: 'ohm', text: `抵抗 ${R} Ω に ${I} A の電流が流れているとき、抵抗の両端の電圧 [V] は。`, ...c,
        explain: `V ＝ I × R。${I} × ${R} ＝ ${V} V。` });
    }
    const R = pick([4, 5, 10, 20, 25]), I = pick([2, 4, 5]), V = R * I;
    const c = choices4(R, [V * I, I / V, R * 2, R / 2], ' Ω');
    return q({ topic: 'ohm', text: `${V} V の電圧を加えると ${I} A の電流が流れる抵抗の値 [Ω] は。`, ...c,
      explain: `R ＝ V ÷ I。${V} ÷ ${I} ＝ ${R} Ω。` });
  },
  series() {
    const a = pick([2, 3, 4, 5, 6]), b = pick([4, 5, 6, 10, 15]), R = a + b;
    const I = pick([2, 4, 5, 10]), V = R * I;
    const par = a * b / (a + b);
    const c = choices4(I, [V / par, V / a, V / b, V * R], ' A');
    return q({ topic: 'series', text: `${a} Ω と ${b} Ω の抵抗を直列につなぎ、${V} V の電圧を加えた。流れる電流 [A] は。`, ...c,
      explain: `直列の合成抵抗は足し算：${a} ＋ ${b} ＝ ${R} Ω。I ＝ ${V} ÷ ${R} ＝ ${I} A。` });
  },
  parallel() {
    const [a, b] = pick([[2, 2], [4, 4], [3, 6], [6, 12], [10, 10], [20, 20], [4, 12], [6, 3], [12, 4], [10, 15], [20, 30]]);
    const R = a * b / (a + b);
    const c = choices4(R, [a + b, (a + b) / 2, Math.abs(a - b) || a * 2, a * b], ' Ω');
    return q({ topic: 'parallel', text: `${a} Ω と ${b} Ω の抵抗を並列につないだときの合成抵抗 [Ω] は。`, ...c,
      explain: `2つの並列は「かけ算 ÷ 足し算」：(${a} × ${b}) ÷ (${a} ＋ ${b}) ＝ ${a * b} ÷ ${a + b} ＝ ${r2(R)} Ω。並列にすると、どちらの抵抗よりも小さくなります。` });
  },
  mixed() {
    const [b, c2] = pick([[4, 4], [6, 6], [10, 10], [3, 6], [6, 12], [20, 20], [12, 4]]);
    const p = b * c2 / (b + c2), a = pick([2, 4, 5, 6, 10]), R = a + p;
    const c = choices4(R, [a + b + c2, a * (b + c2) / (a + b + c2), p, a + (b + c2) / 4], ' Ω');
    return q({ topic: 'mixed', text: `${a} Ω の抵抗に、${b} Ω と ${c2} Ω を並列にしたものを直列につないだ。全体の合成抵抗 [Ω] は。`, ...c,
      explain: `先に並列の部分：(${b} × ${c2}) ÷ (${b} ＋ ${c2}) ＝ ${r2(p)} Ω。それと ${a} Ω の直列なので足して ${r2(R)} Ω。` });
  },
  power() {
    if (Math.random() < 0.5) {
      const V = pick([100, 200]), R = pick([10, 20, 25, 50, 100]), P = V * V / R;
      const c = choices4(P, [V * R, V / R, V * V * R, P / 2], ' W');
      return q({ topic: 'power', text: `抵抗 ${R} Ω に ${V} V の電圧を加えたとき、抵抗で消費される電力 [W] は。`, ...c,
        explain: `P ＝ V² ÷ R（＝ V × I）。${V} × ${V} ÷ ${R} ＝ ${P} W。電流は ${V} ÷ ${R} ＝ ${V / R} A なので、${V} × ${V / R} ＝ ${P} W でも同じ。` });
    }
    const R = pick([2, 4, 5, 10, 20]), I = pick([2, 3, 4, 5, 10]), P = I * I * R;
    const c = choices4(P, [I * R, I * R * R, I * I / R, P * 2], ' W');
    return q({ topic: 'power', text: `抵抗 ${R} Ω に ${I} A の電流が流れているとき、消費される電力 [W] は。`, ...c,
      explain: `P ＝ I² × R。${I} × ${I} × ${R} ＝ ${P} W。` });
  },
  energy() {
    if (Math.random() < 0.5) {
      const W = pick([500, 1000, 1200, 1500, 2000]), hrs = pick([2, 3, 4, 5]), kWh = W * hrs / 1000;
      const c = choices4(kWh, [W * hrs, W / hrs / 1000, kWh * 60, W * hrs / 100], ' kWh');
      return q({ topic: 'energy', text: `消費電力 ${W} W の電気器具を ${hrs} 時間使用したときの電力量 [kWh] は。`, ...c,
        explain: `電力量 ＝ 電力 × 時間。${W} W ＝ ${W / 1000} kW、${W / 1000} × ${hrs} ＝ ${r2(kWh)} kWh。` });
    }
    const kW = pick([1, 2, 3]), min = pick([10, 20, 30, 60]), kJ = kW * min * 60;
    const c = choices4(kJ, [kW * min, kW * min * 3600, kJ / 1000 * 3600, kW * min * 6], ' kJ');
    return q({ topic: 'energy', text: `消費電力 ${kW} kW の電熱器を ${min} 分間使用したときの発熱量 [kJ] は。`, ...c,
      explain: `発熱量 [kJ] ＝ 電力 [kW] × 時間 [秒]。${min} 分 ＝ ${min * 60} 秒。${kW} × ${min * 60} ＝ ${kJ} kJ。（1 kWh ＝ 3600 kJ）` });
  },
  wire() {
    const kL = pick([1, 2, 3, 4]), kD = pick([1, 2, 0.5]);
    if (kL === 1 && kD === 1) return THEORY.wire();
    const f = kL / (kD * kD);
    const fmt = (x) => x >= 1 ? String(r2(x)) : `1/${r2(1 / x)}`;
    const c = choices4(f, [kL / kD, kL * kD * kD, kD * kD / kL, kL * kD], ' 倍', fmt);
    const dt = kD === 1 ? '同じ太さ（直径）' : kD === 2 ? '直径を 2 倍' : '直径を 1/2';
    return q({ topic: 'wire', text: `同じ材質の銅線で、長さを ${kL} 倍、${dt}にすると、電線の抵抗は何倍になるか。`, ...c,
      explain: `電線の抵抗は長さに比例し、断面積に反比例します。断面積は直径の2乗に比例するので、直径 ${fmt(kD)} 倍 → 断面積 ${fmt(kD * kD)} 倍。抵抗は ${kL} ÷ ${fmt(kD * kD)} ＝ ${fmt(f)} 倍。` });
  }
};
// ---------- 第二種 学科：配線図（つなぐ部品） ----------
// リングスリーブ（E形）の選び方と刻印（ホーザン P-737 取扱説明書の組み合わせ表より。1.6mm と 2.0mm の範囲）
export const SLEEVE = [
  { n16: 2, n20: 0, size: '小', mark: '○' },
  { n16: 3, n20: 0, size: '小', mark: '小' }, { n16: 4, n20: 0, size: '小', mark: '小' },
  { n16: 0, n20: 2, size: '小', mark: '小' }, { n16: 1, n20: 1, size: '小', mark: '小' }, { n16: 2, n20: 1, size: '小', mark: '小' },
  { n16: 5, n20: 0, size: '中', mark: '中' }, { n16: 6, n20: 0, size: '中', mark: '中' },
  { n16: 0, n20: 3, size: '中', mark: '中' }, { n16: 0, n20: 4, size: '中', mark: '中' },
  { n16: 3, n20: 1, size: '中', mark: '中' }, { n16: 4, n20: 1, size: '中', mark: '中' }, { n16: 5, n20: 1, size: '中', mark: '中' },
  { n16: 1, n20: 2, size: '中', mark: '中' }, { n16: 2, n20: 2, size: '中', mark: '中' }, { n16: 3, n20: 2, size: '中', mark: '中' },
  { n16: 1, n20: 3, size: '中', mark: '中' }];
const wireText = (r) => [r.n16 ? `1.6 mm ${r.n16}本` : '', r.n20 ? `2.0 mm ${r.n20}本` : ''].filter(Boolean).join('と');
const ZU = {
  sleeve() {
    const r = pick(SLEEVE), opts = ['小・○', '小・小', '中・小', '中・中'], ans = opts.indexOf(r.size + '・' + r.mark);
    return q({ topic: 'sleeve', text: `リングスリーブ（E形）で、${wireText(r)}を終端接続する。使うスリーブの種類と、圧着したあとの刻印の組み合わせは。（種類・刻印）`, choices: opts, answer: ans,
      explain: `${wireText(r)} → スリーブ「${r.size}」、刻印「${r.mark}」。` + (r.mark === '○' ? '1.6 mm 2本だけは、小のスリーブを「○」の刻印で圧着します（ここが一番まちがえやすい）。' : r.size === '小' ? '小のスリーブは、1.6 mm なら3〜4本、2.0 mm なら2本、2.0 mm 1本と1.6 mm 1〜2本まで。' : '小の範囲（1.6 mm 4本まで・2.0 mm 2本まで・2.0 mm 1本＋1.6 mm 2本まで）をこえたら中。') });
  },
  connector() {
    const n = pick([2, 3, 4, 5]);
    const opts = ['2本用', '3本用', '4本用', '5本用'];
    return q({ topic: 'connector', text: `ジョイントボックスの中で、電線 ${n} 本を差込形コネクタで1か所に接続する。使う差込形コネクタは。`, choices: opts, answer: opts.indexOf(n + '本用'),
      explain: `差込形コネクタは、つなぐ電線の本数に合ったもの（${n} 本なら ${n} 本用）を使います。差し込み口があまったり足りなかったりしてはいけません。` });
  }
};

export const TOPIC_NAME = { ohm: 'オームの法則', series: '直列の合成抵抗', parallel: '並列の合成抵抗', mixed: '直列と並列の組み合わせ', power: '電力', energy: '電力量・発熱量', wire: '電線の抵抗', sleeve: 'リングスリーブの種類と刻印', connector: '差込形コネクタ' };

// 道のり：段階ごとの単元。gen があるものが遊べる単元、ないものは「じゅんび中」
export const ROAD = [
  { id: 'k2g', title: '第二種 学科', sub: '四肢択一。一般問題約30問＋配線図問題約20問、60点以上で合格', units: [
    { id: 'theory', title: '電気の基礎理論（計算）', sub: 'オームの法則・合成抵抗・電力・電力量・電線の抵抗', topics: Object.keys(THEORY), memo: 'FORMULAS' },
    { id: 'design', title: '配電理論と配線設計', sub: '電圧降下・許容電流・分岐回路' },
    { id: 'parts', title: '機器・器具・材料と工具', sub: '写真と名前・使い方' },
    { id: 'work', title: '電気工事の施工方法', sub: '工事の種類と決まり' },
    { id: 'inspect', title: '検査方法', sub: '絶縁抵抗・接地抵抗・測定器' },
    { id: 'zu', title: '配線図（つなぐ部品）', sub: 'リングスリーブの種類と刻印・差込形コネクタ（図記号・電線の本数はこれから）', topics: ['sleeve', 'connector'],
      memo: 'おぼえる表（リングスリーブ E形）\n・1.6 mm 2本 → 小、刻印「○」\n・1.6 mm 3〜4本、2.0 mm 2本、2.0 mm 1本＋1.6 mm 1〜2本 → 小、刻印「小」\n・1.6 mm 5〜6本、2.0 mm 3〜4本、2.0 mm 1本＋1.6 mm 3〜5本、2.0 mm 2本＋1.6 mm 1〜3本、2.0 mm 3本＋1.6 mm 1本 → 中、刻印「中」\n・差込形コネクタは、つなぐ本数に合ったもの' },
    { id: 'law', title: '保安に関する法令', sub: '電気工事士法・電気用品安全法など' }] },
  { id: 'k2j', title: '第二種 技能', sub: '公表される候補問題から出題。欠陥がなければ合格', units: [
    { id: 'fukusen', title: '単線図から複線図', sub: '単線図を見てボックスの中の配線を考え、つなぎ目のリングスリーブまで決める', build: [[4, 'two1'], [4, 'two2'], [4, 'full'], [5, 'box'], [5, 'boxOut'], [7, 'living'], [7, 'kitchen'], [7, 'stairs']],
      memo: '複線図の手順（技能試験の考え方）\n① 白：電源の白 → 電灯・コンセントのW\n② 黒：電源の黒 → スイッチ・コンセント（3路なら片方の0）\n③ 渡り線：3路の1と1、3と3\n④ 帰り線：スイッチ（もう片方の3路の0）→ 電灯\n⑤ つなぎ目の本数を数えて、リングスリーブ（または差込形コネクタ）を決める\n※このアプリでは電線はすべて 1.6 mm として考えます' },
    { id: 'kekkan', title: '欠陥さがし', sub: 'どこが欠陥か見分ける' }] },
  { id: 'k1g', title: '第一種 学科', sub: '高圧受電設備・電気応用などが加わる', units: [] },
  { id: 'k1j', title: '第一種 技能', sub: '電動機の制御回路・変圧器・CT・VT など', units: [] }
];
export const QS = Object.assign({}, THEORY, ZU);
// 配線できた盤面から、ボックスのつなぎ目のスリーブを問う（電線はすべて 1.6 mm とする）
export function sleeveFollow(wires) {
  const cnt = {};
  wires.forEach(w => [w.a, w.b].forEach(t => { if (t.startsWith('J.')) cnt[t] = (cnt[t] || 0) + 1; }));
  const pts = Object.entries(cnt).filter(([, n]) => n >= 2 && n <= 6);
  if (!pts.length) return null;
  const [pt, n] = pick(pts), r = SLEEVE.find(x => x.n16 === n && x.n20 === 0);
  const opts = ['小・○', '小・小', '中・小', '中・中'];
  return q({ topic: 'sleeve', point: pt, n, text: `いま配線したボックスの、光っている点（つなぎ目）には電線が ${n} 本集まっています。すべて 1.6 mm のとき、リングスリーブの種類と刻印は。`,
    choices: opts, answer: opts.indexOf(r.size + '・' + r.mark), explain: `1.6 mm ${n}本 → スリーブ「${r.size}」、刻印「${r.mark}」。` + (n === 2 ? '1.6 mm 2本だけは「○」。' : n <= 4 ? '1.6 mm 3〜4本は小のスリーブで刻印「小」。' : '1.6 mm 5〜6本は中。') });
}
export function examQuestion(topics) { return QS[pick(topics)](); }
export { THEORY, ZU };
