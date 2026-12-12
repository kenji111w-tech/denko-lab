import { LESSONS } from '../js/content.js';
import { PICS, picsIn } from '../js/pics.js';
// 試験練習の問題：選択肢が4つでちがうこと、正解を問題文の数字から別に計算して一致すること（node tests/test_exam.mjs）
import { QS, TOPIC_NAME, ROAD, THEORY, ZU, INSPECT, DESIGN, LAW, PARTS, PARTSQ, WORK, WORKQ, KEKKAN, KEKKANQ, RYAKU, YAKUME, KOATSUQ, SANSO, SEIGYOQ, runSeq, HENATSU, SETTI, SHUCHI, KESSEN, CHAIN } from '../js/exam.js';
let n = 0, bad = 0;
const fail = (m, p) => { bad++; if (bad < 10) console.log('NG', m, p.text, p.choices, p.answer); };
const num = (s) => [...s.matchAll(/(\d+(?:\.\d+)?)/g)].map(m => +m[1]);
const val = (c) => { const m = c.match(/^1\/([\d.]+)/); return m ? 1 / +m[1] : parseFloat(c); };
for (const t of Object.keys(THEORY)) for (let k = 0; k < 3000; k++) {
  const p = THEORY[t](); n++;
  if (p.choices.length !== 4 || new Set(p.choices).size !== 4 || !(p.answer >= 0 && p.answer < 4)) { fail('choices', p); continue; }
  const x = num(p.text); let want;
  if (t === 'ohm') want = p.text.includes('流れる電流') ? x[1] / x[0] : p.text.includes('両端の電圧') ? x[0] * x[1] : x[0] / x[1];
  if (t === 'series') want = x[2] / (x[0] + x[1]);
  if (t === 'parallel') want = x[0] * x[1] / (x[0] + x[1]);
  if (t === 'mixed') want = x[0] + x[1] * x[2] / (x[1] + x[2]);
  if (t === 'power') want = p.text.includes('電圧を加えた') ? x[1] * x[1] / x[0] : x[1] * x[1] * x[0];
  if (t === 'energy') want = p.text.includes('kWh') || p.text.includes('時間使用') ? x[0] * x[1] / 1000 : x[0] * x[1] * 60;
  if (t === 'wire') { const L = x[0], d = p.text.includes('直径を 2 倍') ? 2 : p.text.includes('直径を 1/2') ? 0.5 : 1; want = L / (d * d); }
  if (Math.abs(val(p.choices[p.answer]) - want) > 0.011) fail(t + ' answer ' + want, p);
  // 正解以外に、同じ値の選択肢がない
  if (p.choices.filter(c => Math.abs(val(c) - want) < 0.011).length !== 1) fail(t + ' dup value', p);
}
// リングスリーブ：表（ホーザン P-737）を別に書いた判定と照らし合わせる
const sleeveOf = (a, b) => { // a=1.6の本数, b=2.0の本数
  if (a === 2 && b === 0) return '小・○';
  if ((b === 0 && a >= 3 && a <= 4) || (a === 0 && b === 2) || (b === 1 && a >= 1 && a <= 2)) return '小・小';
  if ((b === 0 && a >= 5 && a <= 6) || (a === 0 && b >= 3 && b <= 4) || (b === 1 && a >= 3 && a <= 5) || (b === 2 && a >= 1 && a <= 3) || (b === 3 && a === 1)) return '中・中';
  return null; };
for (let k = 0; k < 3000; k++) {
  const p = ZU.sleeve(); n++;
  const a = +(p.text.match(/1\.6 mm (\d)本/) || [0, 0])[1], b = +(p.text.match(/2\.0 mm (\d)本/) || [0, 0])[1];
  if (sleeveOf(a, b) !== p.choices[p.answer]) fail('sleeve ' + sleeveOf(a, b), p);
  const c = ZU.connector(); n++;
  if (c.choices[c.answer] !== c.text.match(/電線 (\d) 本/)[1] + '本用') fail('connector', c);
}
for (let k = 0; k < 2000; k++) {
  const a = INSPECT.insul(); n++; const want = a.text.includes('漏えい電流') ? '1 mA' : a.text.includes('決められている回路は') ? (a.text.includes('0.4 MΩ') ? '三相4線式 400V の回路' : '三相3線式 200V の電動機回路') : a.text.includes('400V') ? '0.4 MΩ' : a.text.includes('三相3線式 200V') ? '0.2 MΩ' : '0.1 MΩ';
  if (new Set(a.choices).size !== 4) fail('insul4', a);
  if (a.choices[a.answer] !== want) fail('insul', a);
  const e = INSPECT.earth(); n++;
  const elb = e.text.includes('0.5 秒以内') && !e.text.includes('施設していない');
  const wantE = e.text.includes('種類は') ? (e.text.includes('300V をこえる') ? 'C種接地工事' : 'D種接地工事')
    : e.text.startsWith('C種') ? (elb ? '500 Ω' : '10 Ω') : (elb ? '500 Ω' : '100 Ω');
  if (e.choices[e.answer] !== wantE || new Set(e.choices).size !== 4) fail('earth', e);
  const m = INSPECT.meter(); n++; if (new Set(m.choices).size !== 4) fail('meter', m);
}
// 配線設計：問題文の数字から別に計算
const BI = { '1.6': 27, '2.0': 35, '2.6': 48 };
for (let k = 0; k < 3000; k++) {
  const a = DESIGN.allow(); n++; const d = a.text.match(/直径 ([\d.]+) mm/)[1], kk = +a.text.match(/係数は ([\d.]+)/)[1];
  const w = BI[d] * kk; if (w - Math.floor(w) >= 0.7) fail('allow ambiguous', a); if (parseFloat(a.choices[a.answer]) !== Math.floor(w)) fail('allow', a);
  const b = DESIGN.branch(); n++; const bb = +b.text.match(/定格電流 (\d+) A/)[1];
  const want = b.text.includes('太さ') ? { 20: '直径1.6mm以上', 30: '直径2.6mm（断面積5.5mm²）以上', 40: '断面積8mm²以上' }[bb] : { 20: '20A以下', 30: '20A以上30A以下', 40: '30A以上40A以下' }[bb];
  if (b.choices[b.answer] !== want || new Set(b.choices).size !== 4) fail('branch', b);
  const v = DESIGN.vdrop(); n++; const vr = +v.text.match(/抵抗が ([\d.]+) Ω/)[1], vi = +v.text.match(/(\d+) A/)[1];
  if (Math.abs(parseFloat(v.choices[v.answer]) - (v.text.includes('単相3線式') ? 1 : 2) * vi * vr) > 1e-9) fail('vdrop', v);
  const l = DESIGN.loss(); n++; const lr = +l.text.match(/抵抗が ([\d.]+) Ω/)[1], li = +l.text.match(/(\d+) A/)[1];
  if (Math.abs(parseFloat(l.choices[l.answer]) - 2 * li * li * lr) > 1e-9) fail('loss', l);
}
// 法令：答えの文がどの問題でも正しい組か（問題文→正解の対応を別に書いて照らす）
const LAWANS = { '有効期間は': '5年', '1つの都道府県の中だけ': '都道府県の知事', '2つ以上の都道府県': '経済産業大臣', '営業所ごとに置かなければ': '主任電気工事士', '営業所に備え': '絶縁抵抗計・接地抵抗計・回路計', '軽微な工事」は': 'ローゼットやソケット', '室内照明用スイッチを交換': '電気工事士がしなければ', '風力発電設備は': '20kW未満', '再交付を申請する先': '交付した都道府県知事', '再交付を申請できる': 'なくした', '店で売ることは': '禁止', 'になったものは': '10kW以上50kW未満', '第二種電気工事士に、定期講習': 'ない', '特定電気用品以外の電気用品に付ける表示の記号': '丸（○）', '住所が変わった': '手続きはいらない', '作業をしてよいのは': '一般用電気工作物', '書換えを申請する先': '交付した都道府県知事', '免状は。': '携帯して', '定期講習': '5年以内', '表示の記号': 'ひし形', '電気用品は。': 'PSEなどの表示', '付けることができる': '届出をして', '何V以下': '600V以下', '小出力発電設備': '10kW未満' };
for (let k = 0; k < 3000; k++) for (const t of ['license', 'pse', 'kosaku', 'gyo']) {
  const p = LAW[t](); n++; const key = Object.keys(LAWANS).find(x => p.text.includes(x));
  if (!key || !p.choices[p.answer].includes(LAWANS[key]) || new Set(p.choices).size !== 4) fail('law', p);
}
// 工具・材料・器具：名前と使いみちの組が表どおりか、選択肢4つが別々か
for (let k = 0; k < 3000; k++) for (const c of ['tool', 'material', 'device']) {
  const p = PARTSQ[c](); n++; const right = p.choices[p.answer];
  const row = PARTS[c].find(([nm, u]) => p.text.includes(`「${nm}」`) ? u === right : p.text.includes(`「${u}」`) && nm === right);
  if (!row || new Set(p.choices).size !== 4) fail('parts', p);
}
// 施工方法：正解がWORKの正しい文で、ほかの3つはどれも正しい文ではない
const RIGHTS = new Set(Object.values(WORK).flat().map(x => x[0]));
for (let k = 0; k < 3000; k++) for (const c of ['pipe', 'pearth', 'cable']) {
  const p = WORKQ[c](); n++;
  if (!WORK[c].some(x => x[0] === p.choices[p.answer]) || p.choices.filter(x => RIGHTS.has(x)).length !== 1 || new Set(p.choices).size !== 4) fail('work', p);
}
// 欠陥さがし：「欠陥になる」は正解だけが欠陥、「ならない」は正解だけが欠陥でない
const NG = new Set(Object.values(KEKKAN).flat().map(x => x[0])), OK = new Set(Object.values(KEKKAN).flat().map(x => x[1]).filter(Boolean));
for (let k = 0; k < 3000; k++) for (const c of Object.keys(KEKKAN)) {
  const p = KEKKANQ[c](); n++; const want = p.text.includes('欠陥になるものは') ? NG : OK;
  if (p.choices.filter(x => want.has(x)).length !== 1 || !want.has(p.choices[p.answer]) || p.choices.some(x => !NG.has(x) && !OK.has(x)) || new Set(p.choices).size !== 4) fail('kekkan', p);
}
// 分野名がぶつかっていないか（同じ名前だと別の単元の問題が出てしまう）
{ const all = [THEORY, ZU, INSPECT, DESIGN, LAW, PARTSQ, WORKQ, KEKKANQ, KOATSUQ, SANSO, SEIGYOQ, HENATSU, SETTI, KESSEN].flatMap(o => Object.keys(o));
  if (new Set(all).size !== all.length) fail('dup topic', all.filter((x, i) => all.indexOf(x) !== i));
  for (const S of ROAD) for (const U of S.units) for (const t of U.topics || []) { if (!QS[t] || !TOPIC_NAME[t]) fail('topic', t); for (let k = 0; k < 200; k++) { const p = QS[t](); n++; if (p.topic !== t) fail('topic mismatch', [t, p.topic]); } } }
// 図記号
for (let k = 0; k < 3000; k++) { const p = ZU.zukigo(); n++; if (new Set(p.choices).size !== 4 || p.answer < 0) fail('zukigo', p); }
// 高圧：答えの組が表どおりか
for (let k = 0; k < 3000; k++) for (const [t, L] of [['ryaku', RYAKU], ['yakume', YAKUME]]) {
  const p = KOATSUQ[t](); n++; const r = p.choices[p.answer];
  if (!L.some(([a, b]) => (p.text.includes(`「${a}」`) && b === r) || (p.text.includes(`「${b}」`) && a === r)) || new Set(p.choices).size !== 4) fail('koatsu', p);
}
// 三相：問題文の数値から、相ごとに電流を求める別の計算（複素数のベクトルで線電流を出す）と照合
const nums = (t) => (t.match(/[\d.]+/g) || []).map(Number);
const ph = (a) => [Math.cos(a), Math.sin(a)];
for (let k = 0; k < 3000; k++) for (const t of ['ystar', 'delta', 'p3']) {
  const p = SANSO[t](); n++; const got = parseFloat(p.choices[p.answer]); let want;
  if (p.text.includes('力率')) { const [V, I, pf] = nums(p.text).filter(x => x !== 3).slice(0, 3); want = Math.sqrt(3) * V * I * pf / 1000; }
  else {
    const [V, R] = nums(p.text).filter(x => x !== 1).slice(0, 2), D = p.text.includes('Δ');
    // 線間電圧ベクトル Vab、相の電圧はY：Va＝相電圧ベクトル、Δ：Vab そのもの
    const Va = ph(0).map(x => x * V / Math.sqrt(3)), Vb = ph(-2 * Math.PI / 3).map(x => x * V / Math.sqrt(3)), Vc = ph(2 * Math.PI / 3).map(x => x * V / Math.sqrt(3));
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mag = (a) => Math.hypot(a[0], a[1]);
    let Ia, Ptot;
    if (!D) { Ia = mag(Va) / R; Ptot = 3 * mag(Va) ** 2 / R; }
    else { const Iab = sub(Va, Vb).map(x => x / R), Ica = sub(Vc, Va).map(x => x / R); Ia = mag(sub(Iab, Ica)); Ptot = 3 * mag(sub(Va, Vb)) ** 2 / R; }
    want = t === 'p3' ? Ptot / 1000 : Ia;
  }
  if (Math.abs(got - Math.round(want * 10) / 10) > 1e-9 || new Set(p.choices).size !== 4) fail('sanso', [p.text, p.choices, p.answer, want]);
}
// 自己保持：決まった操作列の答えを、手で考えた表と照合
const EXP = [[['start', 'release'], true, true], [['start', 'release'], false, false], [['start', 'release', 'stop'], true, false], [['start', 'release', 'thr'], true, false], [['start'], false, true], [['stop', 'release', 'start', 'release'], true, true], [['start', 'release', 'stop', 'release'], true, false]];
for (const [seq, hold, want] of EXP) { n++; if (runSeq(seq, hold) !== want) fail('runSeq', [seq, hold]); }
for (let k = 0; k < 3000; k++) { const p = SEIGYOQ.jiko(); n++; if (p.choices.length !== 2 || ![0, 1].includes(p.answer)) fail('jiko', p); const p2 = SEIGYOQ.seigyo(); n++; if (new Set(p2.choices).size !== 4) fail('seigyo', p2); }
// 変圧器：問題文の数値から、電力が一次＝二次になることを使った別の計算で照合
const nn = (t) => (t.replace(/,/g, '').match(/\d+(\.\d+)?/g) || []).map(Number);
for (let k = 0; k < 3000; k++) for (const t of ['hen', 'heni', 'vket']) {
  const p = HENATSU[t](); n++; const got = parseFloat(p.choices[p.answer]); const x = nn(p.text); let want;
  if (t === 'hen') want = p.text.includes('巻数比（') ? x[0] / x[1] : x[2] * (x[1] / x[0]);
  if (t === 'heni') { const [V1, V2, I2] = x; want = Math.round(V2 * I2 / V1 * 100) / 100; }
  if (t === 'vket') { const P = x[0]; want = Math.round(Math.sqrt(3) * P * 10) / 10; } // 2台の相電流ベクトルから出しても同じ（√3×V×I）
  if (Math.abs(got - want) > 1e-6 || new Set(p.choices).size !== 4) fail('henatsu', [p.text, p.choices, p.answer, want]);
}
// 道具の絵：絵があって、説明があり、問題・おぼえる表の名前とつながっているか
{
  for (const [k, v] of Object.entries(PICS)) if (!v.svg.startsWith('<svg') || !v.svg.endsWith('</svg>') || v.note.length < 10) fail('pic', k);
  if (picsIn('呼び線挿入器').join() !== '呼び線挿入器' || picsIn('リングスリーブ用圧着工具').join() !== 'リングスリーブ用圧着工具') fail('picsIn longest', '');
  const used = new Set(); for (const S of ROAD) for (const U of S.units) for (const t of U.topics || []) for (let k = 0; k < 300; k++) { const p = QS[t](); picsIn(p.text + p.choices.join() + p.explain).forEach(x => used.add(x)); }
  for (const L of Object.values(LESSONS)) for (const st of L) picsIn(st.text || '').forEach(x => used.add(x));
  const unused = Object.keys(PICS).filter(k => !used.has(k)); console.log('pics', Object.keys(PICS).length, 'unused in questions:', unused.join(',') || 'none');
}
// 接地工事：表どおりか、B種は条件の文から分子を決めて計算
for (let k = 0; k < 3000; k++) {
  let p = SETTI.shuchi(); n++; const r = p.choices[p.answer];
  if (!SHUCHI.some(([a, b, c]) => (p.text.startsWith(a) && (r === b || r === c)) || (p.text.includes(c) && r === a))) fail('shuchi', p);
  p = SETTI.bshu(); n++; const Ig = Number(p.text.match(/電流が (\d+) A/)[1]), num = p.text.includes('施設していない') ? 150 : p.text.includes('1秒以内') ? 600 : 300;
  if (Math.abs(parseFloat(p.choices[p.answer]) - Math.round(num / Ig * 10) / 10) > 1e-9 || new Set(p.choices).size !== 4) fail('bshu', p);
  p = SETTI.kubun(); n++; const t = p.text; const want = t.includes('7,000 V をこえる') ? '特別高圧' : (t.includes('600 V 以下') || t.includes('750 V 以下')) && !t.includes('こえ') ? '低圧' : '高圧';
  if (p.choices[p.answer] !== want) fail('kubun', p);
}
// 結線：並び順は CHAIN の次、CT・VT は比の計算
for (let k = 0; k < 3000; k++) {
  let p = KESSEN.junban(); n++; const cur = p.text.match(/「(.+?)」/)[1];
  if (p.choices[p.answer] !== CHAIN[CHAIN.indexOf(cur) + 1] || new Set(p.choices).size !== 4) fail('junban', p);
  p = KESSEN.ctvt(); n++; const x = nn(p.text); let want;
  if (p.text.includes('CT')) want = x[2] * x[0] / x[1]; else want = x[2] * 6600 / 110;
  if (Math.abs(parseFloat(p.choices[p.answer].replace(/,/g, '')) - want) > 1e-6 || new Set(p.choices).size !== 4) fail('ctvt', [p.text, p.choices, want]);
}
console.log(n, 'exam questions,', bad, 'bad'); process.exit(bad ? 1 : 0);
