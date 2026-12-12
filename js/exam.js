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
  zukigo: zukigoQ,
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

export const TOPIC_NAME = { ohm: 'オームの法則', series: '直列の合成抵抗', parallel: '並列の合成抵抗', mixed: '直列と並列の組み合わせ', power: '電力', energy: '電力量・発熱量', wire: '電線の抵抗', sleeve: 'リングスリーブの種類と刻印', connector: '差込形コネクタ', zukigo: '図記号（スイッチ）', insul: '絶縁抵抗の値', earth: '接地抵抗（D種）', meter: '測定器の名前', allow: '許容電流', branch: '分岐回路', vdrop: '電圧降下', loss: '電力損失', license: '電気工事士法', pse: '電気用品安全法', kosaku: '一般用電気工作物', gyo: '電気工事業法・軽微な工事', tool: '工具', material: '材料', device: '器具（スイッチなど）', pipe: '管の工事', pearth: '金属管の接地', cable: 'ケーブル工事', ksleeve: 'リングスリーブの接続', kconn: '差込形コネクタの接続', kterm: '器具への結線', kcable: '電線の傷', ryaku: '機器の略号', yakume: '機器の役目', ystar: 'Y結線', delta: 'Δ結線', p3: '三相電力', seigyo: '制御回路の部品', jiko: '自己保持回路', hen: '電圧と巻数比', heni: '一次と二次の電流', vket: 'V結線の出力', shuchi: '接地工事の種類', bshu: 'B種の抵抗値', kubun: '電圧の区分', junban: '機器の並び順', ctvt: 'CT・VTの読み' };

// 道のり：段階ごとの単元。gen があるものが遊べる単元、ないものは「じゅんび中」
export const ROAD = [
  { id: 'k2g', title: '第二種 学科', sub: '四肢択一。一般問題約30問＋配線図問題約20問、60点以上で合格', units: [
    { id: 'theory', title: '電気の基礎理論（計算）', sub: 'オームの法則・合成抵抗・電力・電力量・電線の抵抗', topics: Object.keys(THEORY), memo: 'FORMULAS' },
    { id: 'design', title: '配電理論と配線設計', sub: '許容電流・分岐回路・電圧降下・電力損失', topics: ['allow', 'branch', 'vdrop', 'loss'],
      memo: 'おぼえる表（配線設計）\n・許容電流（600Vビニル絶縁電線・単線）：1.6 mm 27 A、2.0 mm 35 A、2.6 mm 48 A。管に入れたら電流減少係数をかける（問題に書いてある）\n・分岐回路：20 A遮断器＝電線1.6 mm以上・コンセント20 A以下／30 A＝2.6 mm以上・20〜30 A／40 A＝8 mm²以上・30〜40 A\n・電圧降下：単相2線式は 2 × I × r、つり合った単相3線式は I × r（中性線に流れない）\n・電力損失：どちらも 2 × I² × r' },
    { id: 'parts', title: '機器・器具・材料と工具', sub: '名前と使いみち（工具・材料・器具）', topics: ['tool', 'material', 'device'] },
    { id: 'work', title: '電気工事の施工方法', sub: '管の工事・金属管の接地・ケーブル工事の決まり', topics: ['pipe', 'pearth', 'cable'] },
    { id: 'inspect', title: '検査方法', sub: '絶縁抵抗・接地抵抗・測定器', topics: ['insul', 'earth', 'meter'],
      memo: 'おぼえる表（検査）\n・絶縁抵抗の最小値（低圧電路）：使用電圧 300V 以下で対地電圧 150V 以下 → 0.1 MΩ、300V 以下のその他 → 0.2 MΩ、300V をこえる → 0.4 MΩ\n・単相3線式 100/200V は対地電圧 100V なので 0.1 MΩ。三相 200V は 0.2 MΩ\n・D種接地工事：100 Ω 以下（0.5 秒以内に動く漏電遮断器があれば 500 Ω 以下）\n・絶縁抵抗計＝絶縁、接地抵抗計＝接地、クランプ形電流計＝電流、検相器＝相順、テスター＝電圧・導通' },
    { id: 'zu', title: '配線図（図記号とつなぐ部品）', sub: 'スイッチの図記号・リングスリーブの種類と刻印・差込形コネクタ', topics: ['zukigo', 'sleeve', 'connector'],
      memo: 'おぼえる表（リングスリーブ E形）\n・1.6 mm 2本 → 小、刻印「○」\n・1.6 mm 3〜4本、2.0 mm 2本、2.0 mm 1本＋1.6 mm 1〜2本 → 小、刻印「小」\n・1.6 mm 5〜6本、2.0 mm 3〜4本、2.0 mm 1本＋1.6 mm 3〜5本、2.0 mm 2本＋1.6 mm 1〜3本、2.0 mm 3本＋1.6 mm 1本 → 中、刻印「中」\n・差込形コネクタは、つなぐ本数に合ったもの\nおぼえる表（スイッチの図記号）\n・● ふつう、●3 3路、●4 4路、●2P 2極\n・●H 位置表示灯内蔵（切で点く、ほたる）、●L 確認表示灯内蔵、●WP 防雨形' },
    { id: 'law', title: '保安に関する法令', sub: '電気工事士法・電気用品安全法・一般用電気工作物・電気工事業法', topics: ['license', 'pse', 'kosaku', 'gyo'],
      memo: 'おぼえる表（法令）\n・第二種電気工事士＝一般用電気工作物（600V以下で受電する住宅・商店など）の工事。自家用電気工作物は第一種\n・免状の書換え（氏名など）・再交付は、交付した都道府県知事へ。作業中は免状を携帯\n・第一種は5年以内ごとに定期講習\n・特定電気用品は ◇PSE（ひし形）、それ以外は ○PSE（丸）。表示のない電気用品は工事に使えない・売れない\n・小出力発電設備の太陽電池は10kW未満（10〜50kW未満は小規模事業用電気工作物。2023年3月から）\n・電気工事業の登録：営業所が1つの都道府県だけ→都道府県知事、2つ以上の都道府県→経済産業大臣。登録の有効期間は5年。営業所ごとに主任電気工事士\n・軽微な工事（資格がいらない）：600V以下で使う差込み接続器・ソケット・ローゼットなどや開閉器に、コードやキャブタイヤケーブルをつなぐ工事。壁のスイッチの交換は電気工事士が必要' }] },
  { id: 'k2j', title: '第二種 技能', sub: '公表される候補問題から出題。欠陥がなければ合格', units: [
    { id: 'fukusen', title: '単線図から複線図', sub: '単線図を見てボックスの中の配線を考え、つなぎ目のリングスリーブまで決める', build: [[4, 'two1'], [4, 'two2'], [4, 'full'], [5, 'box'], [5, 'boxOut'], [7, 'living'], [7, 'kitchen'], [7, 'stairs']],
      memo: '複線図の手順（技能試験の考え方）\n① 白：電源の白 → 電灯・コンセントのW\n② 黒：電源の黒 → スイッチ・コンセント（3路なら片方の0）\n③ 渡り線：3路の1と1、3と3\n④ 帰り線：スイッチ（もう片方の3路の0）→ 電灯\n⑤ つなぎ目の本数を数えて、リングスリーブ（または差込形コネクタ）を決める\n※このアプリでは電線はすべて 1.6 mm として考えます' },
    { id: 'kekkan', title: '欠陥さがし', sub: '仕上がりを見て、欠陥かどうか見分ける（試験センターの判断基準）', topics: ['ksleeve', 'kconn', 'kterm', 'kcable'] }] },
  { id: 'k1g', title: '第一種 学科', sub: '高圧受電設備・電気応用などが加わる', units: [
    { id: 'koatsu', title: '高圧受電設備の機器', sub: '単線結線図の略号と、機器の役目', topics: ['ryaku', 'yakume'] },
    { id: 'sanso', title: '三相交流の計算', sub: 'Y結線・Δ結線の電流、三相電力', topics: ['ystar', 'delta', 'p3'],
      memo: 'おぼえる公式（三相交流）\n・Y結線：1相の電圧＝線間電圧÷√3、線電流＝相電流\n・Δ結線：1相の電圧＝線間電圧、線電流＝相電流×√3\n・三相電力：P ＝ 3 ×（1相の電力）＝ √3 × V × I × 力率\n・同じ抵抗なら、Δ結線の電力はY結線の3倍\n・√3 ≒ 1.73' },
    { id: 'henatsu', title: '変圧器', sub: '巻数比と電圧・電流、V結線の出力', topics: ['hen', 'heni', 'vket'],
      memo: 'おぼえる公式（変圧器）\n・電圧は巻数に比例：V1 ÷ V2 ＝ N1 ÷ N2（＝巻数比 a）\n・電流は巻数に反比例：I1 ÷ I2 ＝ N2 ÷ N1（電力は一次も二次も同じ）\n・V結線の出力＝√3 ×（1台の容量）。利用率 √3÷2 ≒ 86.6 %\n・V結線の出力は、3台のΔ結線の約 57.7 %' },
    { id: 'setti', title: '接地工事と電圧の区分', sub: 'A〜D種の抵抗値と使う所、B種の計算、低圧・高圧・特別高圧', topics: ['shuchi', 'bshu', 'kubun'] }] },
  { id: 'k1j', title: '第一種 技能', sub: '電動機の制御回路・変圧器・CT・VT など', units: [
    { id: 'seigyo', title: '電動機の制御回路', sub: '電磁接触器・熱動継電器・押しボタンと、自己保持の動き', topics: ['seigyo', 'jiko'],
      memo: 'おぼえる表（制御回路）\n・電磁接触器（MC）：コイルに電流→電磁石で接点が閉じる\n・熱動継電器（THR）：過負荷が続くと働き、回路を切らせる（短絡の保護ではない）\n・電磁開閉器＝電磁接触器＋熱動継電器\n・停止ボタン＝b接点（押すと開く）、起動ボタン＝a接点（押すと閉じる）\n・自己保持：起動ボタンに電磁接触器の補助a接点を並列に。離しても回り続け、停止ボタンか熱動継電器で止まる' },
    { id: 'kessen', title: '高圧受電設備の結線', sub: '単線結線図の主な並び順、CT・VTから高圧側の電流・電圧を読む', topics: ['junban', 'ctvt'],
      memo: 'おぼえる表（高圧受電設備の結線）\n・CB形の主な流れ：PAS（区分開閉器）→ VCT（取引用計器）→ DS（断路器）→ VCB（真空遮断器）→ 変圧器 → MCCB\n・CT（変流器）：一次の電流 ＝ 電流計の値 × 変流比（例 150/5 なら ×30）\n・VT（計器用変圧器）：6,600/110 V なら、一次の電圧 ＝ 電圧計の値 × 60' }] }
];
// ---------- 第二種 学科：配電理論と配線設計 ----------
// 600Vビニル絶縁電線（単線）の許容電流は、試験の問題で使われる値（1.6mm 27A・2.0mm 35A・2.6mm 48A）。電流減少係数は問題文に書く。
// 小数点以下の扱いで答えが割れる組（1.6mm×0.70＝18.9、2.6mm×0.56＝26.88）は出さない
const BASE_I = { '1.6': 27, '2.0': 35, '2.6': 48 };
const ALLOW = [['1.6', 4, 0.63], ['1.6', 5, 0.56], ['2.0', 3, 0.70], ['2.0', 4, 0.63], ['2.0', 5, 0.56], ['2.6', 3, 0.70], ['2.6', 4, 0.63]];
// 分岐回路：配線用遮断器の定格 → 電線の太さ・つなげるコンセントの定格
const BRANCH = [[20, '直径1.6mm以上', '20A以下'], [30, '直径2.6mm（断面積5.5mm²）以上', '20A以上30A以下'], [40, '断面積8mm²以上', '30A以上40A以下']];
const DESIGN = {
  allow() {
    const [d, n, k] = pick(ALLOW), A = Math.floor(BASE_I[d] * k);
    const others = [Math.floor(BASE_I[d] * 0.7), Math.floor(BASE_I[d] * 0.63), Math.floor(BASE_I[d] * 0.56), BASE_I[d], Math.floor(BASE_I[d] * k * 0.7)].filter(x => x !== A);
    const c = choices4(A, others, '');
    return q({ topic: 'allow', text: `金属管による低圧屋内配線工事で、管内に直径 ${d} mm の600Vビニル絶縁電線（軟銅線）${n} 本を収めた。電線1本あたりの許容電流 [A] は。ただし、周囲温度は30℃以下、電流減少係数は ${k.toFixed(2)} とする。`, ...c,
      explain: `直径 ${d} mm の許容電流は ${BASE_I[d]} A（1.6 mm 27 A・2.0 mm 35 A・2.6 mm 48 A をおぼえる）。管に入れると熱がこもるので、係数をかける：${BASE_I[d]} × ${k.toFixed(2)} ＝ ${r2(BASE_I[d] * k)} → ${A} A。` });
  },
  branch() {
    const [b, wire, out] = pick(BRANCH), ask = Math.random() < 0.5 ? 'wire' : 'out';
    const opts = ask === 'wire' ? BRANCH.map(x => x[1]).concat(['直径2.0mm以上']) : BRANCH.map(x => x[2]).concat(['15A以下']);
    const sh = shuffle(opts);
    return q({ topic: 'branch', text: ask === 'wire' ? `定格電流 ${b} A の配線用遮断器で保護される分岐回路の電線（軟銅線）の太さとして、決まりに合うものは。` : `定格電流 ${b} A の配線用遮断器で保護される分岐回路に、つなぐことができるコンセントの定格電流は。`,
      choices: sh, answer: sh.indexOf(ask === 'wire' ? wire : out),
      explain: `${b} A の配線用遮断器 → 電線は${wire}、コンセントは${out}。おぼえる組：20 A＝1.6 mm・20 A以下、30 A＝2.6 mm・20〜30 A、40 A＝8 mm²・30〜40 A。` });
  },
  vdrop() {
    const three = Math.random() < 0.5, I = pick([10, 15, 20, 25, 30]), r = pick([0.05, 0.1, 0.15, 0.2]);
    const v = three ? I * r : 2 * I * r;
    const c = choices4(v, three ? [2 * I * r, I * r / 2, 3 * I * r] : [I * r, 4 * I * r, I * r / 2], ' V');
    return q({ topic: 'vdrop', text: three ? `単相3線式100/200Vの回路で、電線1線あたりの抵抗が ${r} Ω、両側の負荷に同じ ${I} A が流れている（中性線には電流が流れない）。電源から負荷までの、片側の電圧降下 [V] は。` : `単相2線式の回路で、電線1線あたりの抵抗が ${r} Ω、負荷電流が ${I} A のとき、電線での電圧降下 [V] は。`, ...c,
      explain: three ? `負荷がつり合った単相3線式では中性線に電流が流れないので、電圧降下は外側の1線ぶん：I × r ＝ ${I} × ${r} ＝ ${r2(v)} V。` : `単相2線式は、行きと帰りの2本で電圧が下がる：2 × I × r ＝ 2 × ${I} × ${r} ＝ ${r2(v)} V。` });
  },
  loss() {
    const three = Math.random() < 0.5, I = pick([10, 15, 20]), r = pick([0.1, 0.2]);
    const P = 2 * I * I * r;
    const c = choices4(P, [I * I * r, 3 * I * I * r, 2 * I * r, 4 * I * I * r], ' W');
    return q({ topic: 'loss', text: three ? `単相3線式の回路で、電線1線あたりの抵抗が ${r} Ω、両側の負荷に同じ ${I} A が流れている（中性線には電流が流れない）。この配線の電力損失 [W] は。` : `単相2線式の回路で、電線1線あたりの抵抗が ${r} Ω、負荷電流が ${I} A のとき、この配線の電力損失 [W] は。`, ...c,
      explain: `電線1本での損失は I² × r。` + (three ? `中性線には流れないので、外側の2線ぶん：2 × ${I}² × ${r} ＝ ${r2(P)} W。` : `行きと帰りの2線ぶん：2 × ${I}² × ${r} ＝ ${r2(P)} W。`) });
  }
};

// ---------- 第一種 技能：電動機の制御回路 ----------
// 出典：三菱電機 電磁開閉器・可逆式電磁開閉器・電磁継電器の製品説明、RSコンポーネンツ（電磁接触器・押しボタン）、DigiKey「3線式スタートストップ回路」
const SEIGYO = [
  ['電磁接触器（MC）', 'コイルに電流を流すと電磁石の力で接点が閉じ、大きな電流の回路を離れた所から入り切りする'],
  ['熱動継電器（サーマルリレー、THR）', '電動機に過負荷などで大きな電流が流れ続けると働き、焼損する前に回路を切らせる（短絡の保護ではない）'],
  ['電磁開閉器（MS）', '電磁接触器と熱動継電器を組み合わせたもの。電動機の始動・停止と焼損保護をする'],
  ['可逆式電磁開閉器', '電動機の正転・逆転を切りかえる。両方が同時に入らないようインタロックがある'],
  ['押しボタンスイッチ（停止用）', '押すと接点が開く（b接点）。ふつうは赤色'],
  ['押しボタンスイッチ（起動用）', '押している間だけ接点が閉じる（a接点）。ふつうは緑色']];
// 自己保持回路：コイル＝停止が押されていない かつ THRが働いていない かつ（起動が押されている または 自己保持の接点が閉）
const STEPS = { start: '起動ボタンを押す', release: '指を離す', stop: '停止ボタンを押す', thr: '熱動継電器が働く' };
function runSeq(seq, hold) {
  let mc = false, thrTrip = false;
  for (const st of seq) {
    if (st === 'thr') thrTrip = true;
    const start = st === 'start', stop = st === 'stop';
    mc = !stop && !thrTrip && (start || (hold && mc));
  }
  return mc;
}
function jikoQ() {
  const hold = Math.random() < 0.75;
  const seqs = [['start', 'release'], ['start', 'release', 'stop'], ['start', 'release', 'stop', 'release'], ['start', 'release', 'thr'], ['start'], ['stop', 'release', 'start', 'release'], ['start', 'release', 'start', 'release']];
  const seq = pick(seqs), run = runSeq(seq, hold);
  const ch = ['回っている', '止まっている'];
  return q({ topic: 'jiko', text: `電動機の制御回路${hold ? '（起動ボタンに、電磁接触器の補助a接点を並列につないだ自己保持回路）' : '（起動ボタンだけで、自己保持の接点をつないでいない回路）'}。\n操作：${seq.map((x, i) => x === 'start' && i === seq.length - 1 ? '起動ボタンを押したまま' : STEPS[x]).join(' → ')}\nこのとき、電動機は。`,
    choices: ch, answer: run ? 0 : 1,
    explain: (hold ? '自己保持回路では、起動ボタンを離しても、電磁接触器自身の補助a接点が起動ボタンの代わりに電流を流し続けます。止めるのは、停止ボタン（b接点）が開いたときか、熱動継電器が働いたとき。' : '自己保持の接点がないので、起動ボタンを押している間だけ回り、離すと止まります。') + `　→ ${run ? '回っている' : '止まっている'}。` });
}
const SEIGYOQ = {
  seigyo() {
    const [a, b] = pick(SEIGYO), others = shuffle(SEIGYO.filter(x => x[0] !== a)).slice(0, 3);
    if (Math.random() < 0.5) { const ch = shuffle([b, ...others.map(x => x[1])]); return q({ topic: 'seigyo', text: `「${a}」の説明として正しいものは。`, choices: ch, answer: ch.indexOf(b), explain: `${a}：${b}。` }); }
    const ch = shuffle([a, ...others.map(x => x[0])]); return q({ topic: 'seigyo', text: `次の説明にあてはまるものは。\n「${b}」`, choices: ch, answer: ch.indexOf(a), explain: `${b} → ${a}。` });
  },
  jiko: jikoQ
};

// ---------- 第一種 学科：三相交流の計算 ----------
// Y結線：相電圧＝線間電圧÷√3、線電流＝相電流。Δ結線：相電圧＝線間電圧、線電流＝√3×相電流。三相電力＝3×（1相の電力）＝√3×V×I×力率
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
const SANSO = {
  ystar() {
    const V = pick([200, 400]), R = pick([5, 10, 20]), I = V / Math.sqrt(3) / R;
    const c = choices4(I, [V / R, Math.sqrt(3) * V / R, V / 3 / R, I / Math.sqrt(3)], ' A', f1);
    return q({ topic: 'ystar', text: `線間電圧 ${V} V の三相交流電源に、1相あたり ${R} Ω の抵抗をY結線（スター結線）でつないだ。線電流 [A] は（小数第1位まで）。`, ...c,
      explain: `Y結線では、1相の抵抗にかかる電圧は線間電圧の 1/√3：${V} ÷ √3 ≒ ${f1(V / Math.sqrt(3))} V。線電流＝相電流＝ ${f1(V / Math.sqrt(3))} ÷ ${R} ≒ ${f1(I)} A。` });
  },
  delta() {
    const V = pick([200, 400]), R = pick([5, 10, 20]), Ip = V / R, I = Math.sqrt(3) * Ip;
    const c = choices4(I, [Ip, 3 * Ip, Ip / Math.sqrt(3), V / Math.sqrt(3) / R], ' A', f1);
    return q({ topic: 'delta', text: `線間電圧 ${V} V の三相交流電源に、1相あたり ${R} Ω の抵抗をΔ結線（デルタ結線）でつないだ。線電流 [A] は（小数第1位まで）。`, ...c,
      explain: `Δ結線では、1相の抵抗に線間電圧がそのままかかる：相電流＝ ${V} ÷ ${R} ＝ ${f1(Ip)} A。線電流は相電流の √3 倍：${f1(Ip)} × √3 ≒ ${f1(I)} A。` });
  },
  p3() {
    if (Math.random() < 0.5) {
      const V = 200, R = pick([5, 10, 20]), delta = Math.random() < 0.5;
      const Vp = delta ? V : V / Math.sqrt(3), P = 3 * Vp * Vp / R / 1000, other = 3 * (delta ? V / Math.sqrt(3) : V) ** 2 / R / 1000;
      const c = choices4(P, [other, P / 3, P * Math.sqrt(3), P / Math.sqrt(3)], ' kW', f1);
      return q({ topic: 'p3', text: `線間電圧 200 V の三相交流電源に、1相あたり ${R} Ω の抵抗を${delta ? 'Δ結線' : 'Y結線'}でつないだ。全体の消費電力 [kW] は（小数第1位まで）。`, ...c,
        explain: `1相の抵抗にかかる電圧は ${delta ? '200 V（Δ結線は線間電圧そのまま）' : '200 ÷ √3 ≒ 115.5 V（Y結線）'}。1相の電力＝V²÷R、全体はその3倍：3 × ${delta ? '200²' : '(200/√3)²'} ÷ ${R} ≒ ${f1(P)} kW。${delta ? 'Y結線の3倍' : 'Δ結線の1/3'}になることもおぼえておくと便利。` });
    }
    const V = pick([200, 400]), I = pick([10, 20, 30, 50]), pf = pick([0.8, 0.9, 1.0]), P = Math.sqrt(3) * V * I * pf / 1000;
    const c = choices4(P, [V * I * pf / 1000, 3 * V * I * pf / 1000, Math.sqrt(3) * V * I / 1000, P / Math.sqrt(3)], ' kW', f1);
    return q({ topic: 'p3', text: `三相3線式の回路で、線間電圧 ${V} V、線電流 ${I} A、力率 ${pf.toFixed(1)} のとき、三相の消費電力 [kW] は（小数第1位まで）。`, ...c,
      explain: `三相電力 P ＝ √3 × V × I × 力率 ＝ √3 × ${V} × ${I} × ${pf.toFixed(1)} ≒ ${f1(P)} kW。` });
  }
};

// ---------- 第一種 技能：高圧受電設備の結線 ----------
// 並び順：関東電気保安協会パンフ（CBタイプのキュービクル：区分開閉器→高圧ケーブル→DS→VT→VCB→LBS→CT…→変圧器→MCCB）、東京電力「受電設備概要図」（VCTは区分開閉器のあと）、鳥取市 単線結線図（PAS→VCT→…）。主な流れだけを問う
const CHAIN = ['PAS（区分開閉器）', 'VCT（取引用計器）', 'DS（断路器）', 'VCB（真空遮断器）', '変圧器', 'MCCB（低圧の配線用遮断器）'];
const KESSEN = {
  junban() {
    const i = Math.floor(Math.random() * (CHAIN.length - 1)), ans = CHAIN[i + 1];
    const ch = shuffle([ans, ...shuffle(CHAIN.filter(x => x !== ans && x !== CHAIN[i])).slice(0, 3)]);
    return q({ topic: 'junban', text: `CB形の高圧受電設備で、電気は電柱から負荷へ順に流れる。主な流れで「${CHAIN[i]}」のすぐ負荷側にあるものは。`, choices: ch, answer: ch.indexOf(ans),
      explain: `主な流れ：${CHAIN.join(' → ')}。（実際はこの間に VT・LA・CT・LBS なども入ります）` });
  },
  ctvt() {
    if (Math.random() < 0.5) {
      const [p1, s1] = pick([[50, 5], [100, 5], [150, 5], [200, 5], [300, 5]]), a = pick([1, 2, 3, 4]), I = a * p1 / s1;
      const c = choices4(I, [a, a * s1, I / 2, I * 2], ' A', (x) => String(Math.round(x * 10) / 10));
      return q({ topic: 'ctvt', text: `変流比 ${p1}/${s1} A の変流器（CT）の二次側につないだ電流計が ${a} A を示している。一次側（高圧の回路）の電流 [A] は。`, ...c,
        explain: `CTは一次の電流を「${p1}：${s1}」の割合で小さくして二次側に出す。一次の電流 ＝ ${a} × ${p1} ÷ ${s1} ＝ ${I} A。` });
    }
    const v2 = pick([100, 105, 110]), V1 = v2 * 60;
    const c = choices4(V1, [v2 * 6, V1 / 2, v2 * 110, V1 + 600], ' V', (x) => Math.round(x).toLocaleString());
    return q({ topic: 'ctvt', text: `変圧比 6,600/110 V の計器用変圧器（VT）の二次側につないだ電圧計が ${v2} V を示している。一次側（高圧の回路）の電圧 [V] は。`, ...c,
      explain: `VTの変圧比は 6,600 ÷ 110 ＝ 60。一次の電圧 ＝ ${v2} × 60 ＝ ${V1.toLocaleString()} V。` });
  }
};

// ---------- 第一種 学科：接地工事と電圧の区分 ----------
// 出典：農林水産省 電気設備指針「接地工事の種類と接地抵抗値」（表4.5-1、C種の使う所は表4.5-3）、パナソニック TERASU辞書（B種接地・D種接地工事・高圧進相コンデンサ・高圧・特別高圧）
const SHUCHI = [
  ['A種接地工事', '10 Ω 以下', '高圧の機械器具の金属製の外箱など（例：高圧進相コンデンサ）'],
  ['B種接地工事', '150 ÷ 1線地絡電流 [Ω] 以下（遮断装置の速さで 300・600 に変わる）', '高圧を低圧に下げる変圧器の、低圧側の中性点'],
  ['C種接地工事', '10 Ω 以下（0.5 秒以内に動く地絡遮断装置があれば 500 Ω 以下）', '300 V をこえる低圧の機械器具の金属製の外箱など'],
  ['D種接地工事', '100 Ω 以下（0.5 秒以内に動く地絡遮断装置があれば 500 Ω 以下）', '300 V 以下の低圧の機械器具の金属製の外箱など']];
const SETTI = {
  shuchi() {
    const [nm, ohm, where] = pick(SHUCHI), others = shuffle(SHUCHI.filter(x => x[0] !== nm)).slice(0, 3), mode = pick(['ohm', 'where', 'name']);
    if (mode === 'ohm') { const ch = shuffle([ohm, ...others.map(x => x[1])]); return q({ topic: 'shuchi', text: `${nm}の接地抵抗値は。`, choices: ch, answer: ch.indexOf(ohm), explain: `${nm}：${ohm}。使う所は、${where}。` }); }
    if (mode === 'where') { const ch = shuffle([where, ...others.map(x => x[2])]); return q({ topic: 'shuchi', text: `${nm}を施す所として正しいものは。`, choices: ch, answer: ch.indexOf(where), explain: `${nm}は、${where}に施す。抵抗値は ${ohm}。` }); }
    const ch = SHUCHI.map(x => x[0]); return q({ topic: 'shuchi', text: `次の所に施す接地工事は。\n「${where}」`, choices: ch, answer: ch.indexOf(nm), explain: `${where} → ${nm}（${ohm}）。` });
  },
  bshu() {
    const Ig = pick([2, 3, 4, 5, 6, 10]), k = pick([150, 300, 600]), R = k / Ig;
    const cond = k === 150 ? '混触したときに高圧側を自動的に遮断する装置は施設していない' : k === 300 ? '混触したとき、1秒をこえ2秒以内に高圧側を自動的に遮断する装置を施設している' : '混触したとき、1秒以内に高圧側を自動的に遮断する装置を施設している';
    const c = choices4(R, [150 / Ig, 300 / Ig, 600 / Ig, Ig * 10], ' Ω', (x) => String(Math.round(x * 10) / 10));
    return q({ topic: 'bshu', text: `変圧器の高圧側の電路の1線地絡電流が ${Ig} A のとき、B種接地工事の接地抵抗値の上限 [Ω] は。ただし、${cond}。`, ...c,
      explain: `B種は「${k} ÷ 1線地絡電流」：${k} ÷ ${Ig} ${Number.isInteger(R) ? '＝' : '≒'} ${Math.round(R * 10) / 10} Ω。分子は、遮断装置なし 150、1秒をこえ2秒以内に遮断 300、1秒以内に遮断 600。` });
  },
  kubun() {
    const rows = [['交流 600 V 以下', '低圧'], ['交流 600 V をこえ 7,000 V 以下', '高圧'], ['7,000 V をこえる', '特別高圧'], ['直流 750 V 以下', '低圧'], ['直流 750 V をこえ 7,000 V 以下', '高圧']];
    const [r, kind] = pick(rows), ch = ['低圧', '高圧', '特別高圧'];
    return q({ topic: 'kubun', text: `電気設備技術基準で、「${r}」の電圧の区分は。`, choices: ch, answer: ch.indexOf(kind), explain: `低圧：交流 600 V 以下・直流 750 V 以下。高圧：それをこえて 7,000 V 以下。特別高圧：7,000 V をこえる。→ ${kind}。` });
  }
};

// ---------- 第一種 学科：変圧器 ----------
// 理想変圧器：V1/V2 ＝ N1/N2、I1/I2 ＝ N2/N1（入力の電力＝出力の電力）。V結線の出力＝√3×（1台の容量）
const HENATSU = {
  hen() {
    const a = pick([30, 33, 60, 66]), V2 = pick([100, 200]), V1 = a * V2, N2 = pick([50, 100, 200]), N1 = a * N2;
    if (Math.random() < 0.5) {
      const c = choices4(V2, [V1 / N2, V2 * 2, V2 / 2, V1 / a / 3], ' V', (x) => String(Math.round(x)));
      return q({ topic: 'hen', text: `一次巻線 ${N1} 回、二次巻線 ${N2} 回の変圧器の一次側に ${V1.toLocaleString()} V を加えた。二次側の電圧 [V] は（損失はないものとする）。`, ...c,
        explain: `電圧は巻数に比例：V2 ＝ V1 × N2 ÷ N1 ＝ ${V1.toLocaleString()} × ${N2} ÷ ${N1} ＝ ${V2} V。巻数比 a ＝ N1 ÷ N2 ＝ ${a}。` });
    }
    const c = choices4(a, [a / 2, a * 2, V2 / 10, a + 3], '', (x) => String(Math.round(x * 10) / 10));
    return q({ topic: 'hen', text: `一次電圧 ${V1.toLocaleString()} V を二次電圧 ${V2} V にする変圧器の巻数比（一次÷二次）は。`, ...c,
      explain: `巻数比 ＝ 電圧の比 ＝ ${V1.toLocaleString()} ÷ ${V2} ＝ ${a}。` });
  },
  heni() {
    const a = pick([30, 33, 60, 66]), V2 = pick([100, 200]), I2 = pick([30, 60, 90, 120, 150]), I1 = I2 / a;
    const c = choices4(I1, [I2 * a, I1 * 2, I2 / 10, I1 / 2], ' A', (x) => String(Math.round(x * 100) / 100));
    return q({ topic: 'heni', text: `一次電圧 ${(a * V2).toLocaleString()} V、二次電圧 ${V2} V の変圧器で、二次側に ${I2} A 流れている。一次側の電流 [A] は（損失はないものとする）。`, ...c,
      explain: `電力は一次も二次も同じ（V1 × I1 ＝ V2 × I2）。電流は巻数比（${a}）に反比例：I1 ＝ ${I2} ÷ ${a} ＝ ${r2(I1)} A。電圧が高い側ほど電流は小さい。` });
  },
  vket() {
    const P = pick([10, 20, 30, 50, 75, 100]), Pv = Math.sqrt(3) * P;
    const c = choices4(Pv, [2 * P, 3 * P, P, P / Math.sqrt(3) * 2], ' kVA', (x) => (Math.round(x * 10) / 10).toFixed(1));
    return q({ topic: 'vket', text: `容量 ${P} kVA の単相変圧器2台をV結線にして三相の負荷に電気を送る。取り出せる三相の容量 [kVA] は（小数第1位まで）。`, ...c,
      explain: `V結線の出力は1台の容量の √3 倍：√3 × ${P} ≒ ${(Math.round(Pv * 10) / 10).toFixed(1)} kVA。2台分（${2 * P} kVA）ではなく、利用率は √3 ÷ 2 ≒ 0.866。3台でΔ結線にしたときの出力（${3 * P} kVA）とくらべると約 57.7 %。` });
  }
};

// ---------- 第一種 学科：高圧受電設備 ----------
// 出典：農林水産省 電気設備指針（略語集・柱上気中開閉器）、東京電力「高圧受電設備について」、関東電気保安協会パンフ、パナソニック TERASU辞書（進相コンデンサ・高圧進相コンデンサ・高圧カットアウト・気中開閉器）、日本電機工業会「高圧進相コンデンサ設備の正しい取扱い」
const RYAKU = [['PAS', '高圧交流気中負荷開閉器（柱上気中開閉器）'], ['VCT', '計器用変圧変流器（取引用計器用変成器）'], ['DS', '断路器'], ['LBS', '高圧交流負荷開閉器'],
  ['VCB', '真空遮断器'], ['LA', '避雷器'], ['VT', '計器用変圧器'], ['CT', '計器用変流器'], ['ZCT', '零相変流器'], ['SC', '進相コンデンサ'], ['SR', '直列リアクトル'], ['PC', '高圧カットアウト'], ['MCCB', '配線用遮断器（低圧）']];
const YAKUME = [
  ['PAS（地絡継電装置付き）', '引込柱の上で電力会社と需要家を区分する開閉器。構内の地絡で開いて、まわりを停電させる波及事故を防ぐ'],
  ['VCT（計器用変圧変流器）', '電力会社が取引用の電力量を測るために置く。VTとCTを組み合わせた構造'],
  ['キュービクル（キュービクル式高圧受電設備）', '高圧で受電するための機器・変圧器・コンデンサなどを、1つの接地された金属製の箱に収めた受電設備'],
  ['SC（進相コンデンサ）', '遅れの無効電力を打ち消して、力率を改善する'],
  ['SR（直列リアクトル）', '進相コンデンサと組み合わせ、高調波や突入電流を抑える'],
  ['PC（高圧カットアウト）', '小さな変圧器（300kVAまで）や進相コンデンサ（50kvarまで）の回路の開閉と、過負荷の保護に使う']];
function koatsuQ(t) {
  const list = t === 'ryaku' ? RYAKU : YAKUME, [a, b] = pick(list), others = shuffle(list.filter(x => x[0] !== a)).slice(0, 3);
  if (t === 'ryaku' || Math.random() < 0.5) {
    const ch = shuffle([b, ...others.map(x => x[1])]);
    return q({ topic: t, text: t === 'ryaku' ? `高圧受電設備の単線結線図で「${a}」と書かれた機器の名前は。` : `「${a}」の役目として正しいものは。`, choices: ch, answer: ch.indexOf(b), explain: `${a}：${b}。` });
  }
  const ch = shuffle([a, ...others.map(x => x[0])]);
  return q({ topic: t, text: `次の役目をもつものは。\n「${b}」`, choices: ch, answer: ch.indexOf(a), explain: `${b} → ${a}。` });
}
const KOATSUQ = { ryaku: () => koatsuQ('ryaku'), yakume: () => koatsuQ('yakume') };

// ---------- 第二種 学科：配線図の図記号（スイッチ） ----------
// 出典：パナソニック「配線図記号の読み方：スイッチ・コンセント」（国土交通省 公共建築設備工事標準図より抜粋、JIS C 0303 による）
// 記号は ● の右に小さく書く文字（傍記）で見分ける。このアプリでは「●3」のように横に並べて書く
const ZUKIGO = [
  ['●', '単極のスイッチ（ふつうのスイッチ）'], ['●3', '3路スイッチ'], ['●4', '4路スイッチ'], ['●2P', '2極スイッチ'],
  ['●H', '位置表示灯内蔵スイッチ（切のときランプが点く）'], ['●L', '確認表示灯内蔵スイッチ'],
  ['●3H', '位置表示灯内蔵の3路スイッチ'], ['●WP', '防雨形スイッチ']];
function zukigoQ() {
  const [sym, name] = pick(ZUKIGO), others = shuffle(ZUKIGO.filter(x => x[0] !== sym)).slice(0, 3);
  if (Math.random() < 0.5) {
    const ch = shuffle([name, ...others.map(x => x[1])]);
    return q({ topic: 'zukigo', text: `配線図で「${sym}」と書かれた器具は。`, choices: ch, answer: ch.indexOf(name), explain: `${sym} は ${name}。●の横の文字で見分けます（3＝3路、4＝4路、2P＝2極、H＝位置表示灯、L＝確認表示灯、WP＝防雨形）。` });
  }
  const ch = shuffle([sym, ...others.map(x => x[0])]);
  return q({ topic: 'zukigo', text: `「${name}」を表す図記号は。`, choices: ch, answer: ch.indexOf(sym), explain: `${name} は ${sym}。H は「ほたる（位置表示灯）」、L は「ランプで確認（確認表示灯）」とおぼえます。` });
}

// ---------- 第二種 技能：欠陥さがし ----------
// 出典：電気技術者試験センター「電気工事士技能試験 欠陥の判断基準」「技能試験の概要と注意すべきポイント」
// 場所ごとに [欠陥になる仕上がり, 欠陥にならない仕上がり]
const KEKKAN = {
  ksleeve: [
    ['リングスリーブを上から見ると、3本のうち心線の先が2本しか見えない', 'リングスリーブを上から見ると、つないだ心線の先が全部見え、上に出ている心線は5mm未満'],
    ['リングスリーブの上の端から、心線が5mm以上出ている', '1.6 mm 2本を小のリングスリーブに入れ、刻印「○」で圧着した'],
    ['被覆をむき過ぎて、リングスリーブの下の端から心線が10mm以上見えている', 'リングスリーブの下の端から10mm以内の絶縁被覆に、小さな傷がある'],
    ['絶縁被覆の上から、リングスリーブを圧着した', null],
    ['1つのリングスリーブに、圧着マークが2つある', null],
    ['1か所の接続に、リングスリーブを2個使った', null],
    ['1.6 mm 2本を、小のリングスリーブの刻印「小」で圧着した', null]],
  kconn: [
    ['差込形コネクタの先の方から見て、差し込んだ心線が見えない', '差込形コネクタの先の方から、差し込んだ心線がはっきり見える'],
    ['差込形コネクタの差込口（下の端）から、心線が見えている', '差込形コネクタの差込口（下の端）から心線が見えず、被覆まで入っている']],
  kterm: [
    ['ランプレセプタクルのねじの端から、心線が5mm以上出ている', 'ランプレセプタクルで、心線を右まわり（時計まわり）にねじに巻き付けて締めた'],
    ['ランプレセプタクルの心線を、左まわりに巻き付けて締めた', 'ランプレセプタクルの台座の中に、ケーブルの外装まで入っている'],
    ['ランプレセプタクルに結線したが、ケーブルの外装が台座の中に入っていない', '電源から来た白い電線を、ランプレセプタクルの接地側の端子につないだ'],
    ['器具の端子のねじで、絶縁被覆の上から締め付けた', null],
    ['電源からの接地側の電線に、白以外の色の電線をつないだ', null]],
  kcable: [
    ['電線を折り曲げると、心線が見える傷が絶縁被覆にある', 'ケーブルの外装に、小さな擦り傷がある程度（折り曲げても中の被覆は見えない）'],
    ['ケーブルの外装に、20mm以上の縦の割れがある', null]]
};
const KEKKAN_NAME = { ksleeve: 'リングスリーブの接続', kconn: '差込形コネクタの接続', kterm: '器具への結線', kcable: '電線の傷', ryaku: '機器の略号', yakume: '機器の役目', ystar: 'Y結線', delta: 'Δ結線', p3: '三相電力', seigyo: '制御回路の部品', jiko: '自己保持回路', hen: '電圧と巻数比', heni: '一次と二次の電流', vket: 'V結線の出力', shuchi: '接地工事の種類', bshu: 'B種の抵抗値', kubun: '電圧の区分', junban: '機器の並び順', ctvt: 'CT・VTの読み' };
const KOK = Object.values(KEKKAN).flat().map(x => x[1]).filter(Boolean);
const KNG = Object.values(KEKKAN).flat().map(x => x[0]);
function kekkanQ(t) {
  const row = pick(KEKKAN[t]);
  if (row[1] && Math.random() < 0.4) {
    const ch = shuffle([row[1], ...shuffle(KNG).slice(0, 3)]);
    return q({ topic: t, text: '技能試験の作品で、欠陥にならないものは。（ほかの3つは欠陥）', choices: ch, answer: ch.indexOf(row[1]), explain: `欠陥にならないのは「${row[1]}」。ほかは、試験センターの欠陥の判断基準にあたります。` });
  }
  const ch = shuffle([row[0], ...shuffle(KOK).slice(0, 3)]);
  return q({ topic: t, text: '技能試験の作品で、欠陥になるものは。（ほかの3つは欠陥ではない）', choices: ch, answer: ch.indexOf(row[0]), explain: `欠陥になるのは「${row[0]}」（${KEKKAN_NAME[t]}）。欠陥が1つでもあると不合格です。` });
}
const KEKKANQ = { ksleeve: () => kekkanQ('ksleeve'), kconn: () => kekkanQ('kconn'), kterm: () => kekkanQ('kterm'), kcable: () => kekkanQ('kcable') };

// ---------- 第二種 学科：電気工事の施工方法 ----------
// 出典：技術評論社 第二種電気工事士 試験対策書の公開見本（金属管工事）、TAC 一問一答（ケーブル工事）、パナソニック TERASU辞書（金属管）、電気設備技術基準（合成樹脂管工事の支持点）
// [正しい文, まちがいの文たち]
const WORK = {
  pipe: [
    ['金属管工事では、管の中で電線を接続してはならない（接続はボックスの中で）', ['金属管工事では、管の中で電線をリングスリーブで接続してよい', '金属管工事では、テープを巻けば管の中で電線を接続してよい']],
    ['合成樹脂管工事でも、管の中で電線を接続してはならない', ['合成樹脂管工事なら、管の中で電線を接続してよい']],
    ['金属管を曲げるとき、曲がりの内側の半径は管の内径の6倍以上にする', ['金属管を曲げるとき、曲がりの内側の半径は管の内径の2倍以上にすればよい', '金属管は、曲がりの半径に決まりはない']],
    ['合成樹脂管（硬質ポリ塩化ビニル電線管）をサドルで支えるとき、支える点の間は1.5m以下にする', ['合成樹脂管をサドルで支えるとき、支える点の間は3m以下にすればよい', '合成樹脂管をサドルで支えるとき、支える点の間は5m以下にすればよい']],
    ['木造の建物の屋側（外の壁）の電線路に、金属管工事をしてはならない', ['木造の建物の屋側（外の壁）の電線路は、金属管工事にしなければならない']],
    ['金属管とボックスは、ボンド線などで電気的に完全に接続する', ['金属管とボックスは、電気的につながないように絶縁する']]],
  pearth: [
    ['300V以下の低圧の電線を収めた金属管には、D種接地工事をする', ['300V以下の低圧の電線を収めた金属管には、A種接地工事をする', '300V以下の低圧の電線を収めた金属管には、C種接地工事をしなければならない']],
    ['300Vをこえる低圧の電線を収めた金属管には、C種接地工事をする', ['300Vをこえる低圧の電線を収めた金属管には、D種接地工事をすればよい', '300Vをこえる低圧の電線を収めた金属管は、接地しなくてよい']]],
  cable: [
    ['ケーブル工事で、ケーブルがガス管と近くなるときは、ガス管にふれないようにする', ['ケーブル工事で、ケーブルはガス管にふれていてもよい', 'ケーブル工事で、ケーブルをガス管にそわせて束ねて固定する']],
    ['ケーブル工事で、ケーブルが水道管と近くなるときは、水道管にふれないようにする', ['ケーブル工事で、ケーブルを水道管に巻き付けて固定してよい']]]
};
const WORK_NAME = { pipe: '管の工事', pearth: '金属管の接地', cable: 'ケーブル工事', ksleeve: 'リングスリーブの接続', kconn: '差込形コネクタの接続', kterm: '器具への結線', kcable: '電線の傷', ryaku: '機器の略号', yakume: '機器の役目', ystar: 'Y結線', delta: 'Δ結線', p3: '三相電力', seigyo: '制御回路の部品', jiko: '自己保持回路', hen: '電圧と巻数比', heni: '一次と二次の電流', vket: 'V結線の出力', shuchi: '接地工事の種類', bshu: 'B種の抵抗値', kubun: '電圧の区分', junban: '機器の並び順', ctvt: 'CT・VTの読み' };
function workQ(t) {
  const [right, wrongs] = pick(WORK[t]);
  const others = Object.values(WORK).flat().filter(x => x[0] !== right).map(x => pick(x[1]));
  const ch = shuffle([right, ...shuffle([...wrongs, ...shuffle(others)].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 3)]);
  return q({ topic: t, text: `${WORK_NAME[t]}について、正しいものは。（ほかの3つはまちがい）`, choices: ch, answer: ch.indexOf(right), explain: `正しいのは「${right}」。` + (t === 'pearth' ? '接地工事は300Vを境に、300V以下はD種、300Vをこえる低圧はC種。' : '') });
}
const WORKQ = { pipe: () => workQ('pipe'), pearth: () => workQ('pearth'), cable: () => workQ('cable') };

// ---------- 第二種 学科：機器・器具・材料と工具 ----------
// 出典：パナソニック TERASU辞書（呼び線挿入器・合成樹脂管用カッター・ケーブルストリッパー・CD管・合成樹脂製可とう電線管・位置表示灯内蔵スイッチ・4路スイッチ・自動点滅器・タイムスイッチ・リモコンスイッチ・差し込みプラグ）、工具メーカーの説明
// 写真の問題は、名前と使いみちの組で出す（写真や図は使わない）
const PARTS = {
  tool: [
    ['ケーブルストリッパ', 'ケーブルの外装（シース）や電線の絶縁被覆をはぎ取る'],
    ['リングスリーブ用圧着工具', 'リングスリーブを圧着して電線どうしを接続する（刻印が入る）'],
    ['呼び線挿入器', '電線管の中に電線を通す（通線ワイヤーを先に通して引っぱる）'],
    ['合成樹脂管用カッタ', '硬質ポリ塩化ビニル電線管（VE管）やPF管・CD管を切断する'],
    ['リーマ', '管を切ったあとの切り口のバリ（とがり）を取る'],
    ['パイプベンダ', '金属管（薄鋼電線管など）を曲げる'],
    ['ノックアウトパンチャ', '金属製のボックスや盤に、配管を通す穴をあける']],
  material: [
    ['CD管（オレンジ色）', '自己消火性がない合成樹脂製可とう電線管。基本はコンクリートに埋め込んで使う'],
    ['PF管', '自己消火性がある合成樹脂製可とう電線管'],
    ['呼び線', 'あとで電線を通しやすいように、空の管にあらかじめ通しておく線（鉄線など）'],
    ['差込形コネクタ', 'ボックスの中で、被覆をはいだ電線を差し込むだけで接続できる部品'],
    ['引掛形コンセント', '刃が円弧に曲がっていて、差し込んで右に回すと抜けない']],
  device: [
    ['位置表示灯内蔵スイッチ（ほたるスイッチ）', 'スイッチが「切」のときにランプが点き、暗い所でスイッチの位置がわかる'],
    ['4路スイッチ', '3か所以上で同じ電灯を点けたり消したりするとき、3路スイッチの間に入れる'],
    ['自動点滅器', 'まわりの明るさで、暗くなると点け、明るくなると消す'],
    ['タイムスイッチ', '決めた時刻になると自動で入れたり切ったりする'],
    ['リモコンスイッチ', 'リモコントランスで100Vを24Vにして、リモコンリレーで照明を点滅させる']]
};
const PARTS_NAME = { tool: '工具', material: '材料', device: '器具' };
function partsQ(cat) {
  const list = PARTS[cat], [name, use] = pick(list);
  if (Math.random() < 0.5) {
    const ch = shuffle([use, ...shuffle(list.filter(x => x[0] !== name)).slice(0, 3).map(x => x[1])]);
    return q({ topic: cat, text: `「${name}」の使いみち（説明）として、正しいものは。`, choices: ch, answer: ch.indexOf(use), explain: `${name}：${use}。` });
  }
  const ch = shuffle([name, ...shuffle(list.filter(x => x[0] !== name)).slice(0, 3).map(x => x[0])]);
  return q({ topic: cat, text: `次の説明にあてはまる${PARTS_NAME[cat]}は。\n「${use}」`, choices: ch, answer: ch.indexOf(name), explain: `${use} → ${name}。` });
}
ROAD[0].units.find(u => u.id === 'parts').memo = 'おぼえる表（名前と使いみち）\n' + Object.keys(PARTS).map(c => `【${PARTS_NAME[c]}】\n` + PARTS[c].map(([n, u]) => `・${n}：${u}`).join('\n')).join('\n');
ROAD[0].units.find(u => u.id === 'work').memo = 'おぼえる表（施工方法）\n' + Object.keys(WORK).map(c => `【${WORK_NAME[c]}】\n` + WORK[c].map(([r]) => `・${r}`).join('\n')).join('\n');
ROAD[1].units.find(u => u.id === 'kekkan').memo = 'おぼえる表（欠陥になるもの）\n' + Object.keys(KEKKAN).map(c => `【${KEKKAN_NAME[c]}】\n` + KEKKAN[c].map(([ng]) => `・${ng}`).join('\n')).join('\n') + '\n【欠陥にならない例】\n' + KOK.map(x => `・${x}`).join('\n');
ROAD[2].units.find(u => u.id === 'koatsu').memo = 'おぼえる表（略号）\n' + RYAKU.map(([a, b]) => `・${a}：${b}`).join('\n') + '\nおぼえる表（役目）\n' + YAKUME.map(([a, b]) => `・${a}：${b}`).join('\n');
ROAD[2].units.find(u => u.id === 'setti').memo = 'おぼえる表（接地工事）\n' + SHUCHI.map(([a, b, c]) => `・${a}：${b}。${c}`).join('\n') + '\nおぼえる表（電圧の区分）\n・低圧：交流 600 V 以下、直流 750 V 以下\n・高圧：低圧をこえて 7,000 V 以下\n・特別高圧：7,000 V をこえる';
const PARTSQ = { tool: () => partsQ('tool'), material: () => partsQ('material'), device: () => partsQ('device') };

// ---------- 第二種 学科：保安に関する法令 ----------
// 出典：都道府県の電気工事士の案内（新潟県・愛知県）、経済産業省の電気用品安全法の案内、産業保安監督部の小規模事業用電気工作物の案内
const lawQ = (topic, text, right, wrongs, explain) => { const ch = shuffle([right, ...wrongs]); return q({ topic, text, choices: ch, answer: ch.indexOf(right), explain }); };
const LAW = {
  license() {
    return pick([
      () => lawQ('license', '第二種電気工事士が、電気工事の作業をしてよいのは。', '一般用電気工作物（600V以下で受電する住宅や商店などの設備）の工事', ['最大電力500kW未満の自家用電気工作物の、すべての工事', '電力会社の発電所の工事', '電圧に関係なく、すべての電気工作物の工事'],
        '第二種電気工事士は一般用電気工作物（600V以下で受電し、同じ構内で使う住宅・商店などの設備）の工事ができます。自家用電気工作物の工事は第一種電気工事士です。'),
      () => lawQ('license', '電気工事士免状の氏名が変わったとき、書換えを申請する先は。', '免状を交付した都道府県知事', ['経済産業大臣', '住んでいる市町村の長', '電力会社'],
        '氏名など免状の記載事項が変わったら、免状を交付した都道府県知事に書換えを申請します（住所の変更は手続き不要）。なくしたり汚したりしたときの再交付も、交付した都道府県知事です。'),
      () => lawQ('license', '電気工事士免状の住所が変わったとき、必要な手続きは。', '手続きはいらない', ['交付した都道府県知事に書換えを申請する', '経済産業大臣に届け出る', '免状を返納する'],
        '住所の変更は手続き不要です。氏名など免状の記載事項が変わったときは、交付した都道府県知事に書換えを申請します。'),
      () => lawQ('license', '第二種電気工事士に、定期講習を受ける義務は。', 'ない', ['1年以内ごとにある', '3年以内ごとにある', '5年以内ごとにある'],
        '定期講習（交付日から5年以内ごと）の義務があるのは第一種電気工事士です（電気工事士法 第4条の3）。第二種にはありません。'),
      () => lawQ('license', '電気工事士が電気工事の作業をするとき、免状は。', '携帯していなければならない', ['家に保管しておけばよい', '会社に預けておけばよい', '持っていなくても、番号を覚えていればよい'],
        '電気工事の作業に従事するときは、電気工事士免状を携帯していなければなりません（電気工事士法 第5条第2項）。'),
      () => lawQ('license', '第一種電気工事士が受けなければならない定期講習は。', '免状の交付を受けた日から5年以内ごと', ['1年以内ごと', '3年以内ごと', '10年以内ごと'],
        '第一種電気工事士は、免状の交付を受けた日から5年以内ごとに、自家用電気工作物の保安についての講習を受けます（電気工事士法 第4条の3）。第二種には定期講習の義務はありません。'),
      () => lawQ('license', '電気工事士免状をなくしたとき、再交付を申請する先は。', '免状を交付した都道府県知事', ['経済産業大臣', '住んでいる市町村の長', '電気工事士の試験を受けた会場'],
        '再交付の申請先は、その免状を交付した都道府県知事です（電気工事士法施行令 第4条第1項。茨城県・宮城県の案内）。今住んでいる県ではなく、交付した県です。'),
      () => lawQ('license', '電気工事士免状の再交付を申請できるのは、どんなときか。', '免状をなくした・破った・汚したとき', ['住所が変わったとき', '勤め先が変わったとき', '5年たったとき'],
        '再交付は、免状をなくした（亡失）・破った（破損）・汚した（汚損）ときです（経済産業省 QA）。住所の変更は手続き不要、氏名が変わったときは書換えです。')
    ])();
  },
  pse() {
    return pick([
      () => lawQ('pse', '電気用品安全法で、特定電気用品（危険が生じるおそれの高いもの）に付ける表示の記号は。', 'ひし形（◇）の中に PSE', ['丸（○）の中に PSE', '四角（□）の中に JIS', '三角（△）の中に PSE'],
        '特定電気用品はひし形（◇）のPSE、それ以外の電気用品は丸（○）のPSEです。特定電気用品は116品目、それ以外は341品目（経済産業省）。'),
      () => lawQ('pse', '電気用品安全法で、特定電気用品以外の電気用品に付ける表示の記号は。', '丸（○）の中に PSE', ['ひし形（◇）の中に PSE', '四角（□）の中に JIS', '三角（△）の中に PSE'],
        '特定電気用品はひし形（◇）のPSE、それ以外の電気用品は丸（○）のPSEです。'),
      () => lawQ('pse', '電気工事士が電気工事に使う電線や配線器具などの電気用品は。', 'PSEなどの表示が付いたものでなければ使ってはならない', ['表示がなくても、安ければ使ってよい', '外国製なら表示はいらない', '自分で作った物なら使ってよい'],
        '電気工事士は、電気用品安全法の表示（PSEマーク）が付いていない電気用品を、電気工作物の設置や変更の工事に使ってはなりません（電気工事士法 第4条第6項）。PSEマークのない電気用品は販売も禁止です。'),
      () => lawQ('pse', '電気用品安全法の PSE マークを電気用品に付けることができるのは。', '届出をして、法律の義務を果たした製造・輸入事業者', ['電気工事士', '電気用品を買った人', '電力会社'],
        'PSEマークは、法律の義務（基準に合っているかの確認や検査）を果たした届出事業者が付けます。国が認証するしくみではありません（経済産業省）。'),
      () => lawQ('pse', 'PSEマークが付いていない電気用品を、店で売ることは。', '禁止されている', ['安ければ売ってよい', '中古品なら売ってよい', '電気工事士なら売ってよい'],
        '電気用品安全法の表示（PSEマーク）のない電気用品は、販売が禁止されています（関東・関西経済産業局）。電気工事士も、表示のない電気用品を工事に使ってはなりません。')
    ])();
  },
  gyo() {
    return pick([
      () => lawQ('gyo', '電気工事業法で、登録電気工事業者の登録の有効期間は。', '5年', ['1年', '3年', '10年'],
        '登録電気工事業者の登録の有効期間は5年です（電気工事業法 第3条第2項）。'),
      () => lawQ('gyo', '営業所を1つの都道府県の中だけに置いて電気工事業を営むとき、登録を受ける先は。', '営業所のある都道府県の知事', ['経済産業大臣', '市町村長', '電力会社'],
        '1つの都道府県の区域内だけに営業所を置くときはその都道府県知事、2つ以上の都道府県に置くときは経済産業大臣の登録を受けます（電気工事業法 第3条）。'),
      () => lawQ('gyo', '営業所を2つ以上の都道府県に置いて電気工事業を営むとき、登録を受ける先は。', '経済産業大臣', ['本社のある都道府県の知事', '市町村長', '電力会社'],
        '2つ以上の都道府県の区域内に営業所を置くときは経済産業大臣、1つの都道府県の中だけなら都道府県知事の登録を受けます（電気工事業法 第3条）。'),
      () => lawQ('gyo', '登録電気工事業者が、営業所ごとに置かなければならないのは。', '主任電気工事士', ['電気主任技術者', '整備管理者', '危険物取扱者'],
        '登録電気工事業者は、営業所ごとに主任電気工事士（第一種電気工事士、または第二種電気工事士で免状取得後3年以上の実務経験がある人）を置きます（福島県・愛知県の案内）。'),
      () => lawQ('gyo', '一般用電気工作物の工事をする電気工事業者が、営業所に備えなければならない器具の組み合わせは。', '絶縁抵抗計・接地抵抗計・回路計', ['高圧検電器・継電器試験装置・絶縁耐力試験装置', 'ノギス・マイクロメータ・トルクレンチ', '水準器・巻尺・墨つぼ'],
        '一般用電気工作物等の工事では、絶縁抵抗計・接地抵抗計・回路計（テスター）を営業所ごとに備えます（愛知県の案内）。'),
      () => lawQ('gyo', '電気工事士の資格がなくてもできる「軽微な工事」は。', '600V以下で使うローゼットやソケットに、コードをつなぐ工事', ['壁に埋め込まれた室内照明用スイッチの交換', '屋内の電線どうしをリングスリーブで接続する工事', '電線管に電線を収める作業'],
        '電気工事士法施行令 第1条の軽微な工事：600V以下で使う差込み接続器・ねじ込み接続器・ソケット・ローゼットなどや開閉器に、コードやキャブタイヤケーブルを接続する工事など（兵庫県の用語集）。壁のスイッチの交換は軽微な工事ではなく、電気工事士が必要です（経済産業省 Q&A）。電線どうしの接続や、電線管に電線を収める作業も、電気工事士の作業です（電気工事士法施行規則 第2条）。'),
      () => lawQ('gyo', '壁に埋め込まれた室内照明用スイッチを交換する工事は。', '電気工事士がしなければならない', ['だれがしてもよい', '電力会社だけがしてよい', '家の持ち主なら資格がなくてもよい'],
        '壁に埋め込まれた室内照明用スイッチの交換は、施行令第1条の「軽微な工事」から外れているので、電気工事士が工事する必要があります（経済産業省 電気工事士法 Q&A）。')
    ])();
  },
  kosaku() {
    return pick([
      () => lawQ('kosaku', '2023年3月の改正で「小規模事業用電気工作物」になった風力発電設備は、出力が何kW未満のものか。', '20kW未満', ['10kW未満', '50kW未満', '500kW未満'],
        '2023年3月20日から、風力発電設備の20kW未満と、太陽電池発電設備の10kW以上50kW未満が「小規模事業用電気工作物」になりました（北海道産業保安監督部）。'),
      () => lawQ('kosaku', '一般用電気工作物は、何V以下の電圧で受電する設備か。', '600V以下', ['100V以下', '300V以下', '7,000V以下'],
        '一般用電気工作物は、600V以下の電圧で受電し、受電した場所と同じ構内で電気を使う設備（一般家庭・商店などの屋内配線）です。'),
      () => lawQ('kosaku', '一般用電気工作物にふくまれる「小出力発電設備」の太陽電池発電設備は、出力が何kW未満のものか（2023年3月の改正後）。', '10kW未満', ['20kW未満', '50kW未満', '500kW未満'],
        '2023年3月20日から、太陽電池発電設備の10kW以上50kW未満は「小規模事業用電気工作物」になりました。一般用電気工作物の小出力発電設備に残る太陽電池は10kW未満です。'),
      () => lawQ('kosaku', '2023年3月の改正で「小規模事業用電気工作物」になったものは。', '出力10kW以上50kW未満の太陽電池発電設備', ['出力10kW未満の太陽電池発電設備', '一般家庭の屋内配線', '600Vをこえて受電する工場の設備'],
        '2023年3月20日から、太陽電池発電設備の10kW以上50kW未満と、風力発電設備の20kW未満が「小規模事業用電気工作物」になりました（北海道産業保安監督部）。10kW未満の太陽電池は一般用電気工作物の小出力発電設備のままです。')
    ])();
  }
};

// ---------- 第二種 学科：検査方法 ----------
// 低圧電路の絶縁抵抗（電気設備技術基準 第58条。横河の絶縁抵抗計カタログの表で確認）、D種接地工事の接地抵抗（同 解釈。農林水産省の共通仕様書の表で確認）
const CIRCUITS = [
  ['単相2線式 100V の電灯回路', 0.1, '対地電圧が 150V 以下'],
  ['単相3線式 100/200V の回路（200V のエアコン回路）', 0.1, '単相3線式 100/200V は、対地電圧が 100V（150V 以下）'],
  ['三相3線式 200V の電動機回路', 0.2, '三相3線式 200V は対地電圧 200V。使用電圧 300V 以下で、対地電圧が 150V をこえる'],
  ['三相4線式 400V の回路', 0.4, '使用電圧が 300V をこえる']];
const INSPECT = {
  insul() {
    const r = Math.random();
    if (r < 0.15) { const opts = ['1 mA', '10 mA', '30 mA', '100 mA'];
      return q({ topic: 'insul', text: '低圧の電路で、停電できないなどの理由で絶縁抵抗を測ることがむずかしいとき、漏えい電流がいくつ以下なら、絶縁性能はよいとされるか。', choices: opts, answer: 0,
        explain: '絶縁抵抗を測るのがむずかしいときは、漏えい電流が 1 mA 以下であればよいとされています（電気設備技術基準の解釈 第14条）。' }); }
    if (r < 0.35) { const c = pick(CIRCUITS.filter(x => x[1] !== 0.1));
      const pool = CIRCUITS.filter(x => x[1] !== c[1]), ch = shuffle([c[0], ...shuffle(pool).slice(0, 3).map(x => x[0])]);
      return q({ topic: 'insul', text: `電線と大地との間の絶縁抵抗が、法令で ${c[1]} MΩ 以上と決められている回路は。`, choices: ch, answer: ch.indexOf(c[0]),
        explain: `${c[2]}ので ${c[1]} MΩ 以上。おぼえ方：使用電圧 300V 以下で対地電圧 150V 以下 → 0.1、300V 以下のその他 → 0.2、300V をこえる → 0.4（MΩ）。` }); }
    const c = pick(CIRCUITS), opts = [0.1, 0.2, 0.4, 1.0];
    return q({ topic: 'insul', text: `${c[0]}で、電線と大地との間の絶縁抵抗の最小値として、法令で決められている値 [MΩ] は。`, choices: opts.map(x => x + ' MΩ'), answer: opts.indexOf(c[1]),
      explain: `${c[2]}ので ${c[1]} MΩ 以上。おぼえ方：使用電圧 300V 以下で対地電圧 150V 以下 → 0.1、300V 以下のその他 → 0.2、300V をこえる → 0.4（MΩ）。` });
  },
  earth() {
    // C種の上限、300V以下／超の種類も（FACTS.md：農林水産省の表、技術評論社・パナソニック）
    const r = Math.random();
    if (r < 0.25) { const elb = Math.random() < 0.5, opts = [10, 100, 300, 500], ans = elb ? 500 : 10;
      return q({ topic: 'earth', text: `C種接地工事の接地抵抗値の上限 [Ω] は。` + (elb ? 'ただし、地絡を生じたときに 0.5 秒以内に自動的に電路を遮断する装置を施設している。' : '（地絡を生じたときに自動的に遮断する装置は施設していない）'),
        choices: opts.map(x => x + ' Ω'), answer: opts.indexOf(ans), explain: 'C種接地工事は 10 Ω 以下。0.5 秒以内に動く地絡遮断装置を施設したときは 500 Ω 以下でよい。（D種は 100 Ω、同じ条件で 500 Ω）' }); }
    if (r < 0.45) { const over = Math.random() < 0.5, opts = ['A種接地工事', 'B種接地工事', 'C種接地工事', 'D種接地工事'], ans = over ? 'C種接地工事' : 'D種接地工事';
      return q({ topic: 'earth', text: `低圧の機械器具の金属製の外箱などに施す接地工事で、使用電圧が ${over ? '300V をこえる' : '300V 以下の'}ときの種類は。`, choices: opts, answer: opts.indexOf(ans),
        explain: '低圧の機械器具の外箱などの接地は、使用電圧 300V 以下は D種、300V をこえるときは C種です。' }); }
    const elb = Math.random() < 0.5, opts = [10, 100, 300, 500], ans = elb ? 500 : 100;
    return q({ topic: 'earth', text: `低圧の電路で、D種接地工事の接地抵抗値の上限 [Ω] は。` + (elb ? 'ただし、地絡を生じたときに 0.5 秒以内に自動的に電路を遮断する装置（漏電遮断器）を施設している。' : '（地絡を生じたときに自動的に遮断する装置は施設していない）'),
      choices: opts.map(x => x + ' Ω'), answer: opts.indexOf(ans),
      explain: 'D種接地工事は 100 Ω 以下。0.5 秒以内に動く漏電遮断器を施設したときは 500 Ω 以下でよい。（C種は 10 Ω、同じ条件で 500 Ω）' });
  },
  meter() {
    const qs = [['電路の絶縁抵抗を測る計器は。', '絶縁抵抗計'], ['接地工事の接地抵抗を測る計器は。', '接地抵抗計'], ['回路を切らずに、電線をはさんで電流を測る計器は。', 'クランプ形電流計'], ['三相回路の相順（相回転）を調べる計器は。', '検相器'],
      ['電圧や導通を調べるのに使う、赤と黒のテストリードがついた計器は。', 'テスター（回路計）'], ['「メガー」とも呼ばれる計器は。', '絶縁抵抗計'], ['「アーステスター」とも呼ばれる計器は。', '接地抵抗計']];
    const [t, a] = pick(qs), all = ['絶縁抵抗計', '接地抵抗計', 'クランプ形電流計', '検相器', 'テスター（回路計）'], opts = [a, ...shuffle(all.filter(x => x !== a)).slice(0, 3)].sort((x, y) => all.indexOf(x) - all.indexOf(y));
    return q({ topic: 'meter', text: t, choices: opts, answer: opts.indexOf(a),
      explain: '絶縁抵抗計（メガー）＝絶縁抵抗、接地抵抗計（アーステスター）＝接地抵抗、クランプ形電流計＝電線をはさんで電流、検相器＝三相の相順。電圧・導通はテスター（回路計）。' });
  }
};
export const QS = Object.assign({}, THEORY, ZU, INSPECT, DESIGN, LAW, PARTSQ, WORKQ, KEKKANQ, KOATSUQ, SANSO, SEIGYOQ, HENATSU, SETTI, KESSEN);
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
export { THEORY, ZU, INSPECT, DESIGN, LAW, PARTS, PARTSQ, WORK, WORKQ, KEKKAN, KEKKANQ, RYAKU, YAKUME, KOATSUQ, SANSO, SEIGYO, SEIGYOQ, runSeq, HENATSU, SETTI, SHUCHI, KESSEN, CHAIN };
