// 画面の流れ：タイトル → 章の地図 → 体験 / 練習 / 確認テスト、ことば、設定
import { ROAD, LABEL, TOPIC_NAME, examQuestion, sleeveFollow } from './exam.js?v=2026.12.11-61';
import { CHAPTERS, nextProblem, sig as gsig, APPLIANCES, ROOMS, ROOM_KEYS, roomProb, CAUSES, SYMPTOMS, diagFor } from './gen.js?v=2026.12.11-61';
import { check, PARTS, solve, continuity, penLit, volts } from './sim.js?v=2026.12.11-61';
import { createBoard } from './board.js?v=2026.12.11-61';
import { LESSONS, WORDS } from './content.js?v=2026.12.11-61';
import { PICS, picsIn } from './pics.js?v=2026.12.11-61';

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const KEY = 'denko-lab-v1';
// 版：直すたびに更新する（iPhoneで新しい版が見えているかを確かめるため）
const APP_VERSION = '2026.12.11-61';
const FUTURE = [];

let save = load();
// 保存データを読む。古い形や壊れた形でも動くように、足りない所・おかしな所を直してから使う
function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
function load() {
  let s; try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { s = {}; }
  s = obj(s);
  s.chap = obj(s.chap);
  for (const k in s.chap) { const c = s.chap[k] = obj(s.chap[k]); c.solved = Math.max(0, Math.floor(Number(c.solved)) || 0); c.best = Math.max(0, Math.floor(Number(c.best)) || 0); c.passed = c.passed === true; c.lesson = c.lesson === true; }
  s.big = s.big === true;
  if (s.road != null) {
    const r = s.road = obj(s.road); r.best = obj(r.best); r.rec = obj(r.rec); r.solved = Number(r.solved) || 0;
    for (const t in r.best) if (typeof r.best[t] !== 'number') delete r.best[t];
    for (const t in r.rec) if (!Array.isArray(r.rec[t]) || r.rec[t].some(x => x !== 0 && x !== 1)) delete r.rec[t];
  }
  if (s.house != null) {
    const hs = obj(s.house), rooms = obj(hs.rooms);
    const okRoom = (k) => { const r = obj(rooms[k]), pr = obj(r.prob); return Array.isArray(pr.parts) && Array.isArray(pr.wires) && Array.isArray(pr.solution); };
    if (ROOM_KEYS.every(okRoom)) { hs.sw = obj(hs.sw); hs.brk = Object.assign({ main: true, 1: true, 2: true, 3: true }, obj(hs.brk)); s.house = hs; } else delete s.house;
  }
  return s;
}
function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } }
const cs = (n) => save.chap[n] = Object.assign({ lesson: false, solved: 0, passed: false, best: 0 }, save.chap[n]); // 古い保存データに足りない項目があってもこわれないように
const isOpen = (n) => n === 1 || cs(n - 1).passed;
function applySize() { document.documentElement.classList.toggle('big', !!save.big); }
applySize();

function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs) { if (k === 'on') Object.entries(attrs.on).forEach(([ev, f]) => e.addEventListener(ev, f)); else if (k === 'cls') e.className = attrs[k]; else if (attrs[k] != null) e.setAttribute(k, attrs[k]); }
  kids.flat(Infinity).filter(c => c != null && c !== false).forEach(c => e.append(c instanceof Node ? c : document.createTextNode(c)));
  return e;
}
// 【言葉】をタップできる用語にする
function rich(text) {
  const frag = document.createDocumentFragment();
  text.split('\n').forEach((line, i) => {
    if (i) frag.append(h('br'));
    line.split(/(【[^】]+】)/).forEach(part => {
      const m = part.match(/^【(.+)】$/);
      if (!m) { frag.append(part); return; }
      const w = WORDS.find(x => x[0].startsWith(m[1])) || WORDS.find(x => x[0].includes(m[1]));
      frag.append(w ? h('button', { cls: 'term-link', on: { click: () => wordPop(w) } }, m[1]) : h('b', {}, m[1]));
    });
  });
  return frag;
}
function wordPop(w) {
  const ov = h('div', { cls: 'overlay', on: { click: (e) => { if (e.target === ov) ov.remove(); } } },
    h('div', { cls: 'pop', role: 'dialog' }, h('h3', {}, w[0]), h('p', {}, w[1]), h('button', { cls: 'btn primary', on: { click: () => ov.remove() } }, 'とじる')));
  document.body.append(ov); ov.querySelector('.pop .btn').focus();
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.overlay').forEach(o => o.remove()); });
// 道具の絵：タップしたときだけ大きく出す
function picPop(k) {
  const P = PICS[k], box = h('div', { cls: 'pic-big' }); box.innerHTML = P.svg;
  const ov = h('div', { cls: 'overlay', on: { click: (e) => { if (e.target === ov) ov.remove(); } } },
    h('div', { cls: 'pop', role: 'dialog' }, h('h3', {}, k), box, h('p', {}, P.note), h('p', { cls: 'small' }, '形をイメージするための絵です。メーカーや製品によって形・色はちがいます。'), h('button', { cls: 'btn primary', on: { click: () => ov.remove() } }, 'とじる')));
  document.body.append(ov); const cb = ov.querySelector('.pop .btn'); if (cb) cb.focus();
}
const picBtns = (text) => { const ks = picsIn(text); return ks.length ? h('div', { cls: 'pic-row' }, ks.map(k => h('button', { cls: 'pic-btn', on: { click: () => picPop(k) } }, '🖼 ' + k + 'の絵'))) : null; };
// おぼえる表：絵のある名前の行には、行の終わりに「🖼 絵」ボタン
// 同じ絵のボタンは表の中で1回だけ。1行に2つ以上あるときは、どの絵かわかるように名前を付ける
function richPics(text) {
  const frag = document.createDocumentFragment(), shown = new Set();
  text.split('\n').forEach((line) => {
    const head = /^(おぼえる(表|公式)|複線図の手順|まとめ|故障診断の進め方)/.test(line), sub = /^【[^】]+】$/.test(line), li = /^[・①-⑨※]/.test(line);
    const row = h('div', { cls: head ? 'memo-h' : sub ? 'memo-sub' : li ? 'memo-li' : 'memo-p' });
    if (sub) row.append(line.slice(1, -1));
    else if (li && line.startsWith('・') && /^・[^：]{1,24}：/.test(line)) { const i = line.indexOf('：'); row.append('・', h('b', {}, rich(line.slice(1, i))), rich(line.slice(i))); }
    else row.append(rich(line));
    const ks = picsIn(line.split('：')[0]).filter(k => !shown.has(k));
    ks.forEach(k => { shown.add(k); row.append(' ', h('button', { cls: 'pic-btn sm', on: { click: () => picPop(k) } }, ks.length > 1 ? '🖼 ' + k : '🖼 絵')); });
    frag.append(row);
  });
  return frag;
}
function screen(title, back, ...body) {
  onTitle(false);
  document.querySelectorAll('.overlay').forEach(o => o.remove()); // 画面を移るとき、ことばの窓を閉じる
  app.innerHTML = '';
  const head = h('header', { cls: 'top' }, back ? h('button', { cls: 'back', 'aria-label': 'もどる', on: { click: back } }, '‹ もどる') : h('span'), h('h1', {}, title), h('span'));
  app.append(head, h('main', {}, ...body));
  window.scrollTo(0, 0);
}

// ---------- タイトル ----------
// キュッポ工房の帯（kyuppo-brand.js が #other-games-slot に入れる）は最初の画面だけに出す。ほかの画面では帯をかくし、右下の刻印も消す（data-kyuppo-play）
function onTitle(on) { document.body.classList.toggle('on-title', on); if (on) app.removeAttribute('data-kyuppo-play'); else app.setAttribute('data-kyuppo-play', ''); }
function title() {
  onTitle(true);
  app.innerHTML = '';
  const started = Object.keys(save.chap).length > 0;
  app.append(h('div', { cls: 'title' },
    h('div', { cls: 'logo', 'aria-hidden': 'true' }, h('span', { cls: 'logo-ring' }), h('span', { cls: 'logo-bulb' })),
    h('h1', {}, '電気の学校'),
    h('p', { cls: 'lead' }, 'いちばん小さな「電気の輪」から、家一軒の配線まで。さわって学ぶ配線の練習アプリ。'),
    h('button', { cls: 'btn primary big', on: { click: map } }, started ? 'つづきから' : 'はじめる'),
    h('button', { cls: 'btn', on: { click: () => search('', title) } }, '🔍 症状からさがす'),
    h('button', { cls: 'btn', on: { click: words } }, 'ことば（用語）'),
    h('button', { cls: 'btn', on: { click: () => summaries(title) } }, '📚 まとめ読み'),
    h('button', { cls: 'btn', on: { click: () => lastMinute(title) } }, '⏰ 試験直前'),
    h('button', { cls: 'btn', on: { click: () => roadMap(title) } }, '🎓 電気工事士への道'),
    h('button', { cls: 'btn', on: { click: () => { save.big = !save.big; store(); applySize(); title(); } } }, '文字の大きさ：' + (save.big ? '大きい' : 'ふつう')),
    h('p', { cls: 'note' }, 'これは個人が作った学習用のアプリです。試験を行う団体やメーカーとは関係ありません。実際の電気工事は、電気工事士の資格が必要です。'),
    h('p', { cls: 'note ver' }, '版 ' + APP_VERSION + '（新しい版にならないときは、ページを読みこみ直してください）')));
}

// ---------- 章の地図 ----------
function map() {
  const list = h('div', { cls: 'chapters' });
  CHAPTERS.forEach(C => {
    const s = cs(C.no), open = isOpen(C.no);
    const badge = s.passed ? h('span', { cls: 'badge ok' }, '合格') : open ? h('span', { cls: 'badge' }, '練習 ' + s.solved + '問') : h('span', { cls: 'badge lock' }, 'まだ');
    list.append(h('button', { cls: 'chap' + (open ? '' : ' locked'), on: { click: () => open ? chapter(C.no) : null } },
      h('span', { cls: 'chap-no' }, String(C.no)), h('span', { cls: 'chap-t' }, h('b', {}, C.title), h('small', {}, C.sub)), badge));
  });
  FUTURE.forEach((f, i) => list.append(h('div', { cls: 'chap future' }, h('span', { cls: 'chap-no' }, String(CHAPTERS.length + i + 1)), h('span', { cls: 'chap-t' }, h('b', {}, f[0]), h('small', {}, f[1])), h('span', { cls: 'badge lock' }, 'じゅんび中'))));
  const road = h('button', { cls: 'road-card', on: { click: () => roadMap(map) } }, h('span', { cls: 'road-icon', 'aria-hidden': 'true' }, '🎓'),
    h('span', { cls: 'chap-t' }, h('b', {}, '電気工事士への道'), h('small', {}, '試験の形式で練習（第二種 → 第一種）。いつでも始められます')), h('span', { cls: 'badge' }, '開く'));
  const nx = CHAPTERS.find(C => isOpen(C.no) && !cs(C.no).passed);
  const nextCard = nx ? h('button', { cls: 'step next-up', on: { click: () => chapter(nx.no) } }, h('span', { cls: 'next-label' }, '▶ つづき'), h('b', {}, `第${nx.no}章 ${nx.title}`), h('small', {}, cs(nx.no).lesson ? '練習と確認テストへ' : '見てさわるから始めよう'))
    : h('button', { cls: 'step next-up', on: { click: () => roadMap(map) } }, h('b', {}, '🎓 全部の章に合格！'), h('small', {}, '電気工事士への道で、試験の練習をしよう'));
  screen('章の地図', title, nextCard, h('p', { cls: 'guide' }, '上から順に進みます。確認テストに合格すると、次の章が開きます。'), list,
    h('h3', { cls: 'road-h' }, '試験の練習'), h('p', { cls: 'small' }, 'もう勉強している人は、ここから試験の練習ができます。'), road,
    h('button', { cls: 'step', on: { click: () => summaries(map) } }, h('b', {}, '📚 まとめ読み'), h('small', {}, '全部の章のまとめを続けて読む（予習・見直しに）')),
    h('button', { cls: 'step', on: { click: () => lastMinute(map) } }, h('b', {}, '⏰ 試験直前'), h('small', {}, 'おぼえる公式・おぼえる表を1つの画面に')));
}

// ---------- 📚 まとめ読み（全部の章のまとめを続けて読む。章の合格に関係なく読める） ----------
function summaries(back) {
  const B = typeof back === 'function' ? back : map;
  const jump = h('div', { cls: 'sum-jump' }, CHAPTERS.map(C => h('a', { href: '#sum' + C.no, on: { click: (e) => { e.preventDefault(); const t = document.getElementById('sum' + C.no); if (t) t.scrollIntoView({ behavior: 'smooth' }); } } }, String(C.no))));
  const secs = CHAPTERS.map(C => h('section', { cls: 'sum-ch', id: 'sum' + C.no }, h('h2', {}, `第${C.no}章 ${C.title}`), h('p', { cls: 'small' }, C.sub),
    ...(LESSONS[C.no] || []).filter(st => st.summary).map(st => h('div', { cls: 'msg memo' }, richPics(st.text))),
    isOpen(C.no) ? h('button', { cls: 'btn toy-b', on: { click: () => chapter(C.no) } }, `第${C.no}章へ（回路をつなぐ・練習）`) : h('p', { cls: 'small' }, 'この章の回路づくり・練習は、前の章に合格すると開きます。')));
  screen('📚 まとめ読み', B, h('p', { cls: 'guide' }, '全部の章の「まとめ」を、続けて読めます。章の合格に関係なく、予習や見直しに使えます。番号を押すと、その章へとびます。'), jump, ...secs);
}

// ---------- ⏰ 試験直前（電気工事士への道の「おぼえる公式・おぼえる表」を1つの画面に） ----------
function lastMinute(back) {
  const B = typeof back === 'function' ? back : map;
  const secs = ROAD.map(S => {
    const us = S.units.filter(U => U.memo);
    return us.length ? h('section', { cls: 'sum-ch' }, h('h2', {}, S.title), ...us.map(U => h('div', { cls: 'msg memo' }, h('div', { cls: 'sum-t' }, U.title), richPics(U.memo === 'FORMULAS' ? FORMULAS : U.memo)))) : null;
  });
  screen('⏰ 試験直前', B, h('p', { cls: 'guide' }, '「電気工事士への道」の単元にある「おぼえる公式」「おぼえる表」を、1つの画面に集めました。試験の前の見直しに使えます。'), ...secs.filter(Boolean));
}

// ---------- 電気工事士への道（試験の練習） ----------
const FORMULAS = 'おぼえる公式\n・オームの法則：V ＝ I × R、I ＝ V ÷ R、R ＝ V ÷ I\n・直列：R ＝ R1 ＋ R2\n・並列（2つ）：R ＝ (R1 × R2) ÷ (R1 ＋ R2)\n・電力：P ＝ V × I ＝ I² × R ＝ V² ÷ R\n・電力量：W[kWh] ＝ P[kW] × 時間[h]\n・発熱量：H[kJ] ＝ P[kW] × 時間[秒]、1 kWh ＝ 3600 kJ\n・電線の抵抗：長さに比例、断面積（直径の2乗）に反比例';
const rs = () => { const r = (save.road ??= { solved: 0, best: {} }); r.rec ??= {}; return r; };
// 分野ごとの最近の結果（1＝正解、0＝まちがい。新しい順に最大5回）
function record(topic, ok) { const a = (rs().rec[topic] ??= []); a.unshift(ok ? 1 : 0); a.length = Math.min(a.length, 5); store(); }
// 苦手＝最近5回のうちまちがいがあり、正解率が8割未満。まちがいの多い順
function weakTopics() {
  return Object.entries(rs().rec).filter(([t, a]) => TOPIC_NAME[t] && a.includes(0) && a.reduce((x, y) => x + y, 0) / a.length < 0.8)
    .map(([t, a]) => ({ t, a, ng: a.filter(x => !x).length })).sort((x, y) => y.ng - x.ng || x.a.length - y.a.length);
}
const REVIEW = { id: 'review', review: true };
function reviewScreen() {
  const W = weakTopics();
  const where = (t) => { for (const S of ROAD) for (const U of S.units) if ((U.topics || []).includes(t)) return `${S.title}・${U.title}`; return ''; };
  screen('🔁 苦手の復習', roadMap, h('p', { cls: 'guide' }, '練習や模試で、最近まちがえた分野をまとめて練習します。何回か続けて正解すると（最近5回の正解が8割になると）、ここから消えます。'),
    ...(W.length ? [
      h('button', { cls: 'step', on: { click: () => examPractice(REVIEW, W.flatMap(w => Array(w.ng).fill(w.t)), '苦手の復習') } }, h('b', {}, `苦手な${W.length}分野をまぜて練習`), h('small', {}, 'まちがいの多い分野ほど、よく出ます')),
      h('p', { cls: 'small' }, '分野ごと（最近の結果：○正解 ×まちがい、左が新しい）'),
      ...W.map(w => h('button', { cls: 'chap unit', on: { click: () => examPractice(REVIEW, [w.t], TOPIC_NAME[w.t]) } },
        h('span', { cls: 'chap-t' }, h('b', {}, TOPIC_NAME[w.t]), h('small', {}, where(w.t))), h('span', { cls: 'badge' }, w.a.map(x => x ? '○' : '×').join(''))))]
      : [h('div', { cls: 'result ok' }, h('p', {}, 'いま、苦手な分野はありません。'), h('p', { cls: 'small' }, '練習や模試でまちがえると、その分野がここに出ます。'))]));
}
// もどり先：最初の画面から来たら最初の画面、章の地図から来たら地図。下の画面から戻ったときは前のまま
let roadBack = map;
function roadMap(back) {
  if (typeof back === 'function') roadBack = back;
  const W = weakTopics();
  const body = [h('p', { cls: 'guide' }, '電気の学校とは別に、いつでも使えます。試験と同じ「イ・ロ・ハ・ニ」の4つから選ぶ形で練習します。'),
    h('button', { cls: 'chap unit review-card', on: { click: reviewScreen } }, h('span', { cls: 'chap-t' }, h('b', {}, '🔁 苦手の復習'), h('small', {}, W.length ? `最近まちがえた分野が ${W.length} つあります` : '練習や模試でまちがえた分野が、ここにたまります')),
      h('span', { cls: 'badge' + (W.length ? '' : ' ok') }, W.length ? `${W.length}分野` : 'なし'))];
  ROAD.forEach(S => {
    body.push(h('h3', { cls: 'road-h' }, S.title), h('p', { cls: 'small' }, S.sub));
    if (!S.units.length) body.push(h('div', { cls: 'chap unit future' }, h('span', { cls: 'chap-t' }, h('b', {}, 'これから作ります'), h('small', {}, '第二種のあとに作ります')), h('span', { cls: 'badge lock' }, 'じゅんび中')));
    S.units.forEach(U => {
      const ready = !!(U.topics || U.build), best = rs().best[U.id];
      body.push(h('button', { cls: 'chap unit' + (ready ? '' : ' future'), on: { click: () => ready && roadUnit(S, U) } },
        h('span', { cls: 'chap-t' }, h('b', {}, U.title), h('small', {}, U.sub)),
        h('span', { cls: 'badge' + (ready ? (best >= 60 ? ' ok' : '') : ' lock') }, ready ? (best != null ? `模試 ${best}点` : 'はじめる') : 'じゅんび中')));
    });
    const units = S.units.filter(U => U.topics);
    if (units.length >= 2) {
      const A = { id: S.id + '-all', all: true, units, mockN: 20 }, best = rs().best[A.id];
      body.push(h('button', { cls: 'chap unit all-mock', on: { click: () => mockTest(S, A) } },
        h('span', { cls: 'chap-t' }, h('b', {}, `📝 ${S.title} 全範囲の模試（20問）`), h('small', {}, `上の${units.length}つの単元から、まんべんなく出題。時間をはかって、最後にまとめて答え合わせ`)),
        h('span', { cls: 'badge' + (best >= 60 ? ' ok' : '') }, best != null ? `${best}点` : 'はじめる')));
    }
  });
  screen('🎓 電気工事士への道', roadBack, ...body);
}
// おぼえる表。長い表は、下まで読んだ所にも「閉じる」をつける（上までもどらなくてよい）
function memoBox(label, body, len, open) {
  const d = h('details', Object.assign({ cls: 'formulas' }, open ? { open: '' } : {}), h('summary', {}, label), h('div', {}, body));
  if (len > 350) d.append(h('button', { cls: 'memo-close', on: { click: () => { d.open = false; d.scrollIntoView({ block: 'start', behavior: 'smooth' }); } } }, '▲ 表を閉じる'));
  return d;
}
function roadUnit(S, U) {
  if (U.build) {
    screen(U.title, roadMap, h('p', { cls: 'guide' }, `${S.title}　${U.sub}`),
      memoBox('手順を見る', rich(U.memo), U.memo.length, true),
      h('button', { cls: 'step', on: { click: () => buildPractice(S, U, 0) } }, h('b', {}, '練習する'), h('small', {}, '部屋・3路・家の部屋から順に。配線できたら、つなぎ目のスリーブも答える')));
    return;
  }
  const best = rs().best[U.id];
  screen(U.title, roadMap, h('p', { cls: 'guide' }, `${S.title}　${U.sub}`),
    memoBox(U.memo === 'FORMULAS' ? 'おぼえる公式を見る' : 'おぼえる表を見る', richPics(U.memo === 'FORMULAS' ? FORMULAS : U.memo), (U.memo === 'FORMULAS' ? FORMULAS : U.memo).length),
    h('button', { cls: 'step', on: { click: () => examPractice(U, U.topics, 'ぜんぶまぜて') } }, h('b', {}, '① 練習（ぜんぶまぜて）'), h('small', {}, '1問ずつ答えと解説。何問でも')),
    h('p', { cls: 'small' }, '分野をしぼって練習'),
    h('div', { cls: 'topic-grid' }, U.topics.map(t => h('button', { cls: 'chip', on: { click: () => examPractice(U, [t], TOPIC_NAME[t]) } }, TOPIC_NAME[t]))),
    h('button', { cls: 'step', on: { click: () => mockTest(S, U) } }, h('b', {}, '② ミニ模試（10問）'), h('small', {}, (best != null ? `これまでの最高 ${best}点。` : '') + '時間をはかって、最後にまとめて答え合わせ。60点で合格ライン')));
}
function buildPractice(S, U, i) {
  const [n, g] = U.build[i % U.build.length], prob = CHAPTERS[n - 1].gens[g]();
  const back = () => roadUnit(S, U);
  const view = problemView(n, prob, {
    nextLabel: 'つなぎ目のスリーブへ', onNext: () => follow(),
    onResult: (ok, first, bd) => { if (ok) { rs().solved++; store(); } last = bd; }
  });
  let last = null;
  const follow = () => {
    const qn = last && sleeveFollow(last.state.wires);
    if (!qn) { buildPractice(S, U, i + 1); return; }
    // 盤面をもう一度見せて、つなぎ目を光らせる
    const host = h('div', { cls: 'board-host' });
    const fb = h('div', { cls: 'feedback', hidden: '', 'aria-live': 'polite' });
    const next = h('button', { cls: 'btn go', hidden: '', on: { click: () => buildPractice(S, U, i + 1) } }, 'つぎの問題');
    let done = false;
    const list = examChoices(qn, (k, btn) => {
      if (done) return; done = true;
      list.querySelectorAll('button').forEach((b, j) => { b.disabled = true; if (j === qn.answer) b.classList.add('right'); });
      if (k !== qn.answer) btn.classList.add('wrong');
      fb.hidden = false; fb.className = 'feedback ' + (k === qn.answer ? 'ok' : 'ng'); fb.innerHTML = '';
      fb.append(h('b', {}, k === qn.answer ? '正解！' : `ざんねん。正解は ${LABEL[qn.answer]}`), h('p', {}, qn.explain)); next.hidden = false;
    });
    screen(`${U.title}：つなぎ目`, back, host, h('div', { cls: 'goal exam-q' }, h('p', {}, qn.text)), list, fb, h('div', { cls: 'actions' }, h('span'), next));
    const bd = createBoard(host, { parts: last.state.parts, wires: last.state.wires.map(w => Object.assign({}, w, { fixed: true })), colors: true, panel: prob.panel }, { locked: true, editable: false });
    bd.setProbes([{ t: qn.point, cls: 'pen lit', label: '' }]);
    window.__cur = { prob: qn };
  };
  screen(`${U.title}（${i % U.build.length + 1}/${U.build.length}）`, back, ...view);
}
function examChoices(p, onPick) {
  return h('div', { cls: 'choices' }, p.choices.map((c, k) => h('button', { cls: 'btn choice exam-choice', on: { click: (e) => onPick(k, e.currentTarget) } }, h('b', { cls: 'ilabel' }, LABEL[k]), ' ' + c)));
}
function examPractice(U, topics, name, stat = { ok: 0, n: 0 }) {
  // さいきんの4問と同じ問題は、なるべく出さない（だめなら、直前と同じでなければよい）
  const rec = (stat.rec ??= []);
  let p = examQuestion(topics);
  for (let t = 0; t < 30 && rec.includes(qsig(p)); t++) p = examQuestion(topics);
  for (let t = 0; t < 20 && rec.length && qsig(p) === rec[rec.length - 1]; t++) p = examQuestion(topics);
  rec.push(qsig(p)); if (rec.length > 4) rec.shift();
  stat.last = qsig(p);
  const fb = h('div', { cls: 'feedback', hidden: '', 'aria-live': 'polite' });
  const next = h('button', { cls: 'btn go', hidden: '', on: { click: () => examPractice(U, topics, name, stat) } }, 'つぎの問題');
  let done = false;
  const counter = h('p', { cls: 'counter' }, `正解 ${stat.ok} / ${stat.n}`);
  const list = examChoices(p, (k, btn) => {
    if (done) return; done = true; stat.n++;
    const ok = k === p.answer; if (ok) { stat.ok++; rs().solved++; store(); } record(p.topic, ok);
    counter.textContent = `正解 ${stat.ok} / ${stat.n}`;
    list.querySelectorAll('button').forEach((b, i) => { b.disabled = true; if (i === p.answer) b.classList.add('right'); });
    if (!ok) btn.classList.add('wrong');
    fb.hidden = false; fb.className = 'feedback ' + (ok ? 'ok' : 'ng'); fb.innerHTML = '';
    fb.append(h('b', {}, ok ? '正解！' : `ざんねん。正解は ${LABEL[p.answer]}`), h('p', {}, p.explain));
    const pb = picBtns(p.text + ' ' + p.choices.join(' ') + ' ' + p.explain); if (pb) fb.append(pb);
    next.hidden = false;
  });
  screen(`練習：${name}`, () => U.review ? reviewScreen() : roadUnit(ROAD.find(S => S.units.includes(U)), U), counter,
    h('div', { cls: 'goal exam-q' }, h('small', {}, TOPIC_NAME[p.topic]), h('p', {}, p.text)), list, fb, h('div', { cls: 'actions' }, h('span'), next));
  window.__cur = { prob: p };
}
const qsig = (p) => p.text + '|' + [...p.choices].sort().join('|'); // 問題文と選択肢の組（同じ問題かどうか）
function mockTest(S, U) {
  // 全範囲の模試（U.all）は単元を順にまわす。どちらも同じ問題文が重ならないように選ぶ
  const N = U.mockN || 10, name = U.all ? '全範囲の模試' : 'ミニ模試', home = () => U.all ? roadMap() : roadUnit(S, U);
  const qs = [];
  for (let k = 0; k < N; k++) {
    let p;
    if (!U.all) { for (let t = 0; t < 30; t++) { p = examQuestion([t < 10 ? U.topics[k % U.topics.length] : U.topics[Math.floor(Math.random() * U.topics.length)]]); if (!qs.some(x => qsig(x) === qsig(p))) break; } } // ミニ模試も同じ問題が重ならないように（同じ分野で無理なら、同じ単元のほかの分野から）
    else { const T = U.units[k % U.units.length].topics; for (let t = 0; t < 10; t++) { p = examQuestion([T[Math.floor(Math.random() * T.length)]]); if (!qs.some(x => qsig(x) === qsig(p))) break; } }
    qs.push(p);
  }
  if (U.all) qs.sort(() => Math.random() - 0.5);
  const picks = Array(N).fill(null), t0 = Date.now();
  let i = 0, timer = null;
  const clock = h('span', { cls: 'clock' });
  const tick = () => { const s2 = Math.floor((Date.now() - t0) / 1000); clock.textContent = `${Math.floor(s2 / 60)}:${String(s2 % 60).padStart(2, '0')}`; };
  const back = () => { clearInterval(timer); home(); };
  function show() {
    const p = qs[i];
    const list = examChoices(p, (k) => { picks[i] = k; if (i < N - 1) { i++; show(); } else finish(); });
    if (picks[i] != null) list.children[picks[i]].classList.add('picked');
    screen(`${name} ${i + 1} / ${N}`, back, h('p', { cls: 'counter' }, '時間 ', clock, '　答えは最後にまとめて'), h('div', { cls: 'goal exam-q' }, h('p', {}, p.text)), list,
      h('div', { cls: 'actions' }, i ? h('button', { cls: 'btn', on: { click: () => { i--; show(); } } }, 'まえの問題') : h('span'), h('span')));
    tick(); window.__cur = { prob: p };
  }
  function finish() {
    clearInterval(timer);
    qs.forEach((p, k) => record(p.topic, picks[k] === p.answer));
    const okN = qs.filter((p, k) => picks[k] === p.answer).length, score = Math.round(okN * 100 / N), pass = score >= 60;
    const sec = Math.floor((Date.now() - t0) / 1000);
    const b = rs().best; if (b[U.id] == null || score > b[U.id]) b[U.id] = score; store();
    screen(name + 'の結果', home,
      h('div', { cls: 'result ' + (pass ? 'ok' : 'ng') }, h('p', { cls: 'score' }, `${score} 点`), h('p', {}, (pass ? '合格ライン（60点）をこえました！' : 'あと少し。まちがえた問題の解説を読んで、もう一度。') + `　時間 ${Math.floor(sec / 60)}分${sec % 60}秒`)),
      ...qs.map((p, k) => h('div', { cls: 'review-q ' + (picks[k] === p.answer ? 'ok' : 'ng') }, h('b', {}, `${k + 1}. ${picks[k] === p.answer ? '○' : '×'}　${TOPIC_NAME[p.topic]}`), h('p', {}, p.text),
        h('p', { cls: 'small' }, `あなた：${LABEL[picks[k]]}（${p.choices[picks[k]]}）　正解：${LABEL[p.answer]}（${p.choices[p.answer]}）`), h('p', { cls: 'small' }, p.explain), ...[picBtns(p.text + ' ' + p.choices.join(' ') + ' ' + p.explain)].filter(Boolean))),
      okN < N ? h('button', { cls: 'step', on: { click: reviewScreen } }, h('b', {}, '🔁 苦手の復習へ'), h('small', {}, 'まちがえた分野を、まとめて練習できます')) : null,
      h('div', { cls: 'actions' }, h('button', { cls: 'btn', on: { click: home } }, 'もどる'), h('button', { cls: 'btn go', on: { click: () => mockTest(S, U) } }, 'もう一度')));
  }
  timer = setInterval(tick, 1000);
  show();
}


function chapter(n) {
  const C = CHAPTERS[n - 1], s = cs(n);
  // つぎにやるところ：見てさわる → 練習（3問正解まで）→ 確認テスト（整備の学校と同じ）
  const nx = s.passed ? 0 : !s.lesson ? 1 : s.solved < 3 ? 2 : 3;
  const tag = (k) => k === nx ? h('span', { cls: 'next-tag' }, '▶ つぎはここ') : null;
  const cl = (k, done) => 'step' + (done ? ' done' : '') + (k === nx ? ' next' : '');
  screen(`第${n}章 ${C.title}`, map,
    h('p', { cls: 'guide' }, C.sub),
    h('button', { cls: cl(1, s.lesson), on: { click: () => lesson(n, 0) } }, tag(1), h('b', {}, '① 見てさわる'), h('small', {}, s.lesson ? '見おわった' : 'まずはここから')),
    h('button', { cls: cl(2, false), on: { click: () => practice(n, 0, null) } }, tag(2), h('b', {}, '② 練習'), h('small', {}, `何問でも。いままでに ${s.solved} 問正解` + (nx === 2 ? '（3問正解でテストへ）' : ''))),
    C.search ? h('button', { cls: 'step house-step', on: { click: () => search('', () => chapter(9)) } }, h('b', {}, '🔍 症状からさがす'), h('small', {}, '「電灯が点かない」などの症状から、どこを見るかがわかる')) : '',
    C.house ? h('button', { cls: 'step house-step', on: { click: () => house() } }, h('b', {}, '★ 家一軒を配線する'), h('small', {}, `4部屋を配線して、家じゅうを点ける（${houseDone()}/4部屋 完成）`)) : '',
    h('button', { cls: cl(3, s.passed), on: { click: () => test(n) } }, tag(3), h('b', {}, '③ 確認テスト'), h('small', {}, s.passed ? `合格（${s.best}/5）` : '5問中4問で合格')));
}

// ---------- 単線図（お手本）：ボックスから各器具へ1本線で ----------
const SNS = 'http://www.w3.org/2000/svg';
function S(tag, a, par) { const e = document.createElementNS(SNS, tag); for (const k in a) e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; }
function tansen(parts) {
  const H = Math.max(...parts.map(p => p.y)) + 50, jb = parts.find(p => p.type === 'jb');
  const svg = S('svg', { viewBox: `0 0 360 ${H}`, class: 'tansen-svg', role: 'img', 'aria-label': '単線図' });
  parts.forEach(p => { if (p !== jb) S('line', { x1: jb.x, y1: jb.y, x2: p.x, y2: p.y, class: 'ts-line' }, svg); });
  parts.forEach(p => {
    const { x, y } = p, mark = p.mark || ((p.name || '').match(/（(.+?)）$/) || [])[1] || (p.name || '').slice(-1);
    if (p.type === 'ac') { S('rect', { x: x - 34, y: y - 18, width: 68, height: 36, rx: 6, class: 'ts-box' }, svg); S('text', { x, y: y + 6, class: 'ts-t' }, svg).textContent = '電源'; }
    if (p.type === 'jb') S('circle', { cx: x, cy: y, r: 9, class: 'ts-box' }, svg);
    if (p.type === 'lamp') { S('circle', { cx: x, cy: y, r: 16, class: 'ts-box' }, svg); S('path', { d: `M${x - 11} ${y - 11}L${x + 11} ${y + 11}M${x + 11} ${y - 11}L${x - 11} ${y + 11}`, class: 'ts-line thin' }, svg); S('text', { x: x + 30, y: y + 6, class: 'ts-t' }, svg).textContent = mark; }
    if (p.type === 'switch') { S('circle', { cx: x, cy: y, r: 8, class: 'ts-dot' }, svg); S('text', { x: x + 24, y: y + 6, class: 'ts-t' }, svg).textContent = mark; }
    if (p.type === 'sw3') { S('circle', { cx: x, cy: y, r: 8, class: 'ts-dot' }, svg); S('text', { x: x + 12, y: y + 4, class: 'ts-t small' }, svg).textContent = '3'; S('text', { x, y: y + 32, class: 'ts-t small mid' }, svg).textContent = (p.name || '').slice(0, 2); }
    if (p.type === 'outlet') { S('circle', { cx: x, cy: y, r: 15, class: 'ts-box' }, svg); S('path', { d: `M${x - 5} ${y - 8}V${y + 8}M${x + 5} ${y - 8}V${y + 8}`, class: 'ts-line thin' }, svg); }
  });
  return h('figure', { cls: 'tansen' }, h('figcaption', {}, '単線図（お手本）'), svg);
}

// ---------- 見てさわる ----------
function lesson(n, i) {
  const L = LESSONS[n], step = L[i];
  const next = h('button', { cls: 'btn primary', on: { click: () => { if (i + 1 < L.length) lesson(n, i + 1); else { cs(n).lesson = true; store(); chapter(n); } } } }, i + 1 < L.length ? 'つぎへ' : '練習へ進む');
  // 「〜しよう・〜てみよう」など、やることの文を色付きの太字にして、説明と見分けやすくする
  const todoRich = (t) => { const frag = document.createDocumentFragment();
    (t.match(/(?:[^。（]|（[^）]*）)*(?:。|$)/g) || []).filter(x => x).forEach(sen => { const core = sen.replace(/。$/, '').replace(/（[^）]*）$/, '');
      frag.append(/(よう|ろう|こう|そう|おう|とう|ごう|ぼう)$/.test(core) ? h('span', { cls: 'todo-in' }, rich(sen)) : rich(sen)); });
    return frag; };
  const msg = step.summary ? h('div', { cls: 'msg memo' }, richPics(step.text)) : h('div', { cls: 'msg' }, todoRich(step.text), ...[picBtns(step.text)].filter(Boolean));
  const done = h('div', { cls: 'done', hidden: '' });
  const dots = h('div', { cls: 'dots' }, L.map((_, k) => h('span', { cls: k === i ? 'on' : '' })));
  const body = [dots, msg];
  if (n === 1 && i === 3) body.push(h('p', { cls: 'small' }, '💡 点線のことば（ショートなど）をタップすると、意味が出ます。')); // はじめて点線のことばが出る画面
  let bd = null;
  if (step.parts) {
    const host = h('div', { cls: 'board-host' }); body.push(host);
    const prob = { parts: step.parts, wires: step.wires, colors: step.colors ?? n >= 3, panel: step.panel };
    if (step.tansen) body.splice(body.indexOf(host), 0, tansen(step.parts));
    const mt = {};
    bd = createBoard(host, prob, { locked: step.locked, showLive: step.showLive, editable: !!step.goal && !step.noEdit && !step.meter, probe: () => !!mt.m, onProbe: (t) => mt.m.probe(t) });
    if (step.startColor) bd.setColor(step.startColor);
    if (step.colors && step.goal && !step.meter) body.push(colorBar(bd));
    const log = [];
    const tryGoal = () => { if (step.goal && step.goal(bd.sim, bd.state, log) && done.hidden) { done.hidden = false; done.innerHTML = ''; done.append(rich(step.done)); next.disabled = false; next.className = 'btn go'; next.textContent = i + 1 < L.length ? 'つぎへ' : '練習へ進む'; } };
    if (step.meter) { mt.m = meter(bd, step.meter, (rd) => { log.push(rd); tryGoal(); }); body.splice(body.indexOf(host) + 1, 0, mt.m.el); }
    const wbar = wireBar(bd); body.push(wbar);
    if (step.goal) { next.disabled = true; next.className = 'btn'; next.textContent = 'やってみよう'; }
    bd.on(() => { wbar.sync(); tryGoal(); });
  } else if (step.house) {
    const hs = demoHouse(step.preset);
    const w = houseWidget(hs, { onChange: () => { if (step.goal(hs) && done.hidden) { done.hidden = false; done.innerHTML = ''; done.append(rich(step.done)); next.disabled = false; next.className = 'btn go'; next.textContent = i + 1 < L.length ? 'つぎへ' : '練習へ進む'; } } });
    body.push(w);
    if (step.goal) { next.disabled = true; next.className = 'btn'; next.textContent = 'やってみよう'; }
  } else if (step.amps) {
    // 電流の足し算（器具を選ぶと合計の電流がわかる。20Aをこえるとブレーカーが落ちる）
    const w = ampWidget(() => { if (done.hidden) { done.hidden = false; done.innerHTML = ''; done.append(rich(step.done)); next.disabled = false; next.className = 'btn go'; next.textContent = i + 1 < L.length ? 'つぎへ' : '練習へ進む'; } });
    body.push(w);
    next.disabled = true; next.className = 'btn'; next.textContent = 'やってみよう';
  } else msg.classList.add('summary');
  body.push(done, h('div', { cls: 'actions' }, i > 0 ? h('button', { cls: 'btn', on: { click: () => lesson(n, i - 1) } }, 'まえへ') : h('span'), next));
  screen(`第${n}章 見てさわる`, () => chapter(n), ...body);
}

function ampWidget(onTrip) {
  const sel = new Set(); let tripped = false;
  const list = h('div', { cls: 'amp-list' }), meter = h('div', { cls: 'amp-meter' }), bar = h('div', { cls: 'amp-fill' }), info = h('p', { cls: 'amp-info' });
  meter.append(bar, h('span', { cls: 'amp-limit' }, '20A'));
  const status = h('p', { cls: 'amp-status' });
  const reset = h('button', { cls: 'btn', hidden: '', on: { click: () => { tripped = false; sel.clear(); draw(); } } }, 'ブレーカーを入れなおす');
  APPLIANCES.forEach(([nm, w], i) => list.append(h('button', { cls: 'amp-chip', 'aria-pressed': 'false', on: { click: () => { if (tripped) return; sel.has(i) ? sel.delete(i) : sel.add(i); draw(); } } }, h('b', {}, nm), h('small', {}, w + 'W'))));
  function draw() {
    const W = [...sel].reduce((a, i) => a + APPLIANCES[i][1], 0), A = W / 100;
    if (A > 20 && !tripped) { tripped = true; onTrip(); }
    list.querySelectorAll('.amp-chip').forEach((b, i) => { b.classList.toggle('on', sel.has(i)); b.setAttribute('aria-pressed', String(sel.has(i))); b.disabled = tripped; });
    bar.style.width = Math.min(100, A / 25 * 100) + '%'; bar.className = 'amp-fill' + (A > 20 ? ' over' : A > 15 ? ' warn' : '');
    info.textContent = W ? `合計 ${W}W ÷ 100V ＝ ${A}A` : '使う器具をタップして選ぼう';
    status.className = 'amp-status' + (tripped ? ' trip' : ''); status.textContent = tripped ? 'ブレーカーが落ちた！ 20Aをこえました。この回路の電気が全部止まります。' : `回路1（20A）：あと ${Math.round((20 - A) * 10) / 10}A 使えます`;
    reset.hidden = !tripped;
  }
  draw();
  return h('div', { cls: 'amp' }, h('p', { cls: 'amp-head' }, '回路1（20Aのブレーカー）のいくつかのコンセントで、同時に使う器具'), list, meter, info, status, reset);
}

// ---------- 測る道具（検電器・テスター） ----------
// modes：'pen'（検電器）'volt'（テスターの電圧）'cont'（テスターの導通）。端子をタップして当てる
const MODE = { pen: '検電器', volt: '電圧（テスター）', cont: '導通（テスター）' };
function meter(bd, modes, onRead) {
  let mode = modes[0], pts = [];
  const read = h('div', { cls: 'meter-read' }), sub = h('p', { cls: 'meter-sub' });
  const tabs = h('div', { cls: 'meter-tabs', role: 'radiogroup', 'aria-label': '測る道具' });
  modes.forEach(m => { const [main, sub] = MODE[m].split('（'); tabs.append(h('button', { cls: 'meter-tab', role: 'radio', 'aria-label': MODE[m], on: { click: () => { mode = m; pts = []; show(); } } }, main, sub ? h('small', {}, '（' + sub) : null)); });
  const powerOn = () => { const st = bd.state; const b = st.parts.filter(p => p.type === 'brk'); return b.length ? b.some(p => p.on) : true; };
  function show(emit) {
    tabs.querySelectorAll('.meter-tab').forEach((b, k) => { b.classList.toggle('on', modes[k] === mode); b.setAttribute('aria-checked', String(modes[k] === mode)); });
    const r = bd.sim, st = bd.state; read.className = 'meter-read'; let rd = null;
    if (mode === 'pen') {
      if (!pts.length) { read.textContent = '−'; sub.textContent = '端子をタップして、検電器を当てよう。'; bd.setProbes([]); }
      else { const lit = penLit(r, pts[0]); rd = { mode, a: pts[0], lit };
        read.textContent = lit ? '光って鳴った！' : '光らない'; if (lit) read.className = 'meter-read lit';
        sub.textContent = lit ? '電気が来ている（黒の側）。' : '電気が来ていないか、白（接地側）。';
        bd.setProbes([{ t: pts[0], cls: 'pen' + (lit ? ' lit' : ''), label: lit ? '光る' : '−' }]); }
    } else {
      const lab = [{ cls: 'red', label: '赤' }, { cls: 'black', label: '黒' }];
      bd.setProbes(pts.map((t, k) => Object.assign({ t }, lab[k])));
      if (mode === 'cont' && powerOn()) { read.textContent = '測れません'; sub.textContent = '導通は、電源を切ってから測ります。ブレーカーを「切」にしよう。'; }
      else if (pts.length < 2) { read.textContent = mode === 'volt' ? '− V' : '−'; sub.textContent = pts.length ? 'つぎに、黒い棒を当てる端子をタップ。' : '赤い棒を当てる端子をタップ。'; }
      else if (mode === 'volt') { const v = volts(r, pts[0], pts[1]); rd = { mode, a: pts[0], b: pts[1], v }; read.textContent = v + ' V'; sub.textContent = v ? '2つの端子の間に、電気を流そうとする力（電圧）がある。' : '2つの端子の間に電圧の差がない。'; }
      else { const c = continuity(st.parts, st.wires, Object.fromEntries(st.parts.filter(p => PARTS[p.type].sw).map(p => [p.id, p.on])), pts[0], pts[1]); rd = { mode, a: pts[0], b: pts[1], c };
        read.textContent = { wire: 'ピー！ 0Ω', load: '数十Ω', none: '∞（鳴らない）' }[c]; if (c === 'wire') read.className = 'meter-read lit';
        sub.textContent = { wire: '線でつながっている（導通あり）。', load: '電灯などの器具を通ってつながっている（器具の抵抗がある）。', none: 'つながっていない（導通なし）。' }[c]; }
    }
    if (rd && emit) onRead(rd, emit === 'tap');
  }
  const probe = (t) => { if (mode === 'pen') pts = [t]; else pts = pts.length >= 2 ? [t] : pts.concat(t === pts[0] ? [] : [t]); show('tap'); };
  bd.on(() => show(true));
  show(false);
  return { el: h('div', { cls: 'meter' }, tabs, read, sub), probe, get mode() { return mode; } };
}

// ---------- 故障診断 ----------
const COST = { pen: 1, volt: 2, cont: 2 };
const termName = (parts, t) => {
  const [pid, k] = t.split('.'), p = parts.find(q => q.id === pid) || {};
  if (p.type === 'jb') return 'ボックスの点';
  if (p.type === 'ac') return `家の電源の${k === 'L' ? '黒' : '白'}`;
  const lab = { brk: { Lo: '黒', No: '白' }, lamp: { W: 'W', C: '中心側' }, outlet: { W: 'W', L: '黒の側' }, sw3: { c: '0', t1: '1', t3: '3' } }[p.type];
  if (p.type === 'switch') return `${p.name || 'スイッチ'}の${(p.flip ? k === 'b' : k === 'a') ? '左' : '右'}の端子`;
  return `${p.type === 'brk' ? p.name + 'のブレーカー' : p.name || '部品'}の${lab ? lab[k] : k}`;
};
function diagView(n, prob, { onResult, nextLabel, onNext, testMode }) {
  const wrap = [];
  let minutes = 0, wrong = 0, answered = false, swapped = false;
  const log = [];
  wrap.push(h('div', { cls: 'goal story' }, h('small', {}, 'お客さんの話'), h('b', {}, prob.title), h('p', {}, prob.text)));
  const host = h('div', { cls: 'board-host' }); wrap.push(host);
  const mt = {};
  const bd = createBoard(host, prob, { locked: false, editable: false, probe: () => true, onProbe: (t) => mt.m.probe(t) });
  window.__cur = { prob, bd };
  const timeEl = h('p', { cls: 'diag-time' });
  const logEl = h('ol', { cls: 'diag-log' });
  const upd = () => { timeEl.textContent = `かかった時間：${minutes}分（測った回数 ${log.filter(x => x.m).length}）`; };
  const add = (text, m) => { minutes += m; log.push({ text, m }); logEl.append(h('li', {}, text + (m ? `（${m}分）` : ''))); upd(); };
  mt.m = meter(bd, prob.meter, (rd, tap) => {
    if (!tap || answered) return;
    const P = bd.state.parts;
    const txt = rd.mode === 'pen' ? `検電器：${termName(P, rd.a)} → ${rd.lit ? '光る' : '光らない'}`
      : rd.mode === 'volt' ? `テスター（電圧）：${termName(P, rd.a)}と${termName(P, rd.b)} → ${rd.v}V`
        : `テスター（導通）：${termName(P, rd.a)}と${termName(P, rd.b)} → ${{ wire: 'ピー', load: '器具を通ってつながる', none: '鳴らない' }[rd.c]}`;
    add(txt, COST[rd.mode]);
  });
  wrap.push(mt.m.el, timeEl);
  const note = h('p', { cls: 'small diag-note' }, '端子をタップして測ろう。スイッチやブレーカーはタップで切りかえ（時間はかかりません）。測るたびに時間がかかります。');
  wrap.push(note);
  const fb = h('div', { cls: 'feedback', hidden: '', 'aria-live': 'polite' });
  const tools = h('div', { cls: 'diag-tools' });
  if (prob.parts.some(p => p.type === 'lamp')) tools.append(h('button', { cls: 'btn', on: { click: (e) => {
    if (answered || swapped) return; swapped = true; e.currentTarget.disabled = true;
    const lamp = bd.state.parts.find(p => p.type === 'lamp');
    if (lamp.dead) { lamp.dead = false; bd.render(); add('電球を替えてみる → ' + (bd.sim.lit[lamp.id] ? '点いた！' : '（スイッチを入れると点くか確かめよう）'), 3); }
    else add('電球を替えてみる → 変わらない', 3);
  } } }, '電球を替えてみる（3分）'));
  const list = h('div', { cls: 'choices', hidden: '' });
  const decide = h('button', { cls: 'btn go', on: { click: () => { list.hidden = !list.hidden; } } }, '原因を決める');
  tools.append(decide);
  wrap.push(tools, list, fb);
  const nextBtn = h('button', { cls: 'btn go', hidden: '', on: { click: onNext } }, nextLabel);
  const finish = (ok) => {
    answered = true; list.querySelectorAll('button').forEach(b => { b.disabled = true; }); decide.hidden = true; tools.hidden = true;
    const bestMin = prob.best.reduce((a, x) => a + x[1], 0);
    fb.hidden = false; fb.className = 'feedback ' + (ok ? 'ok' : 'ng'); fb.innerHTML = '';
    fb.append(h('b', {}, ok ? (wrong ? `正解！（${wrong}回まちがえた）` : '正解！') : 'ざんねん'), h('p', {}, '原因：' + CAUSES[prob.answer]), h('p', {}, '直し方：' + prob.fix),
      h('div', { cls: 'review' }, h('h4', {}, `ふりかえり　あなた ${minutes}分 ／ お手本 ${bestMin}分`),
        wrong ? h('p', { cls: 'small' }, `まちがえた分：5分×${wrong}回`) : '', h('p', { cls: 'small' }, 'お手本の調べ方'), h('ol', {}, prob.best.map(x => h('li', {}, x[0] + (x[1] ? `（${x[1]}分）` : '')))),
        log.length ? [h('p', { cls: 'small' }, 'あなたの調べ方'), logEl] : h('p', { cls: 'small' }, '（測らずに決めました。次は測って確かめてから決めよう）')));
    onResult(ok, wrong === 0, bd); nextBtn.hidden = false;
  };
  prob.causes.forEach(c => list.append(h('button', { cls: 'btn choice', on: { click: (e) => {
    if (answered) return;
    if (c === prob.answer) { finish(true); return; }
    wrong++; e.currentTarget.disabled = true; e.currentTarget.classList.add('wrong'); minutes += 5; upd();
    if (testMode) { finish(false); return; }
    fb.hidden = false; fb.className = 'feedback hint'; fb.innerHTML = '';
    fb.append(h('b', {}, `ちがうようです（＋5分）。ヒント ${Math.min(wrong, 3)}`), h('p', {}, prob.hints[Math.min(wrong, 3) - 1]));
  } } }, CAUSES[c])));
  upd();
  wrap.push(h('div', { cls: 'actions' }, h('span'), nextBtn));
  return wrap;
}

// 🔍 症状からさがす：書き方がちがっても見つかるように、ひらがなにそろえて、ことばの一部でも当てる
const kana = (t) => t.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s、。・,.!?！？「」（）()]/g, '');
export function searchSymptoms(q) {
  const toks = q.split(/[\s　、,]+/).map(kana).filter(Boolean);
  if (!toks.length) return [];
  // 「電気」「部屋」のように、どの症状にも出てくる広いことばだけで当てない（ほかに当たりがないときだけ使う）
  const GEN = ['電気', '部屋'].map(kana);
  const score = (useGen) => SYMPTOMS.map(sy => {
    const ws = [...sy.words, sy.title].map(kana).map(w => useGen ? w : GEN.reduce((x, g) => x === g ? '' : x, w)).filter(Boolean);
    // 入れたことばのうち、いくつに当たったか（hit）を先に、つぎに当たりの長さ（sc）でならべる（整備の学校と同じ）
    let sc = 0, hit = 0;
    toks.forEach(t => { let h = 0; ws.forEach(w => { if (w.length >= 2 && t.includes(w)) { sc += w.length; h = 1; } else if (t.length >= 2 && w.includes(t)) { sc += t.length; h = 1; } }); hit += h; });
    return { sy, sc, hit };
  }).filter(x => x.sc > 0);
  let r = score(false); if (!r.length && toks.every(t => GEN.includes(t))) r = score(true);
  return r.sort((a, b) => b.hit - a.hit || b.sc - a.sc).map(x => x.sy);
}
const DANGER = ['焦げ', 'こげ', '煙', 'けむり', '火花', 'バチバチ', '燃え', 'もえ', '熱い', 'あつい', '熱く', '溶け', '感電', 'ビリビリ', 'ビリッ', 'しびれ', '漏電', 'ろうでん', '発火', '火事'];
// もどり先：第9章から来たら第9章、最初の画面から来たら最初の画面。練習から戻ったときは前のまま
let searchBack = () => chapter(9);
function search(q, back) {
  if (typeof back === 'function') searchBack = back;
  const input = h('input', { type: 'search', cls: 'search-in', placeholder: '例：電灯がつかない', 'aria-label': '症状を入れる', value: q });
  const res = h('div', { cls: 'search-res' });
  const run = () => {
    const v = input.value.trim(); res.innerHTML = '';
    const hits = v ? searchSymptoms(v) : SYMPTOMS;
    // 危ないサイン（焦げ・煙・火花・熱い・感電など）は、練習より先に安全の案内を出す
    if (v && DANGER.some(w => kana(v).includes(kana(w)))) res.append(h('div', { cls: 'feedback ng danger-note' }, h('b', {}, '⚠ 危ないサインです'),
      h('p', {}, '焦げたにおい・煙・火花・コンセントや器具が熱い・さわるとビリッとする、などは火事や感電のおそれがあります。すぐに使うのをやめ、差込プラグを抜いて、専門の業者（電気工事店など）に点検してもらいましょう。自分で分解したり直したりしないでください（素人の修理で発火した例があります）。'),
      h('p', { cls: 'small' }, 'このアプリの症状さがしは、練習用です。')));
    if (v && !hits.length) { res.append(h('div', { cls: 'sym' }, h('p', {}, '近い症状が見つかりませんでした。ことばを変えてみよう（例：「電灯 つかない」「コンセント 使えない」「ブレーカー 落ちる」）。わからないときは、むりに自分で直さず、専門の業者（電気工事店など）に相談しましょう。'),
      h('button', { cls: 'btn', on: { click: () => { input.value = ''; run(); } } }, '症状をぜんぶ見る'))); return; }
    (hits.length ? hits : SYMPTOMS).forEach(sy => res.append(h('div', { cls: 'sym' }, h('b', {}, sy.title),
      h('p', { cls: 'small' }, 'どこを見る？（この順に）'), h('ol', {}, sy.guide.map(g => h('li', {}, g))),
      h('p', { cls: 'small' }, '考えられる原因：' + sy.faults.map(f => CAUSES[f]).join('／')),
      h('button', { cls: 'btn go', on: { click: () => symPractice(sy, input.value) } }, 'この症状で練習する'))));
  };
  input.addEventListener('input', run);
  const chips = h('div', { cls: 'search-ex' }, ['電灯 つかない', 'コンセント 使えない', 'ブレーカー 落ちた', 'スイッチ切っても 検電器 光る', '階段 片方'].map(t => h('button', { cls: 'chip', on: { click: () => { input.value = t; run(); } } }, t)));
  screen('🔍 症状からさがす', searchBack, h('p', { cls: 'guide' }, '困っていることを、ふつうのことばで入れてみよう。近い症状と、調べる順番が出ます。'), h('div', { cls: 'search-box' }, h('span', { 'aria-hidden': 'true' }, '🔍'), input), chips, res);
  run();
}
function symPractice(sy, q) {
  const prob = diagFor(sy.faults[Math.random() * sy.faults.length | 0]);
  const view = problemView(9, prob, { nextLabel: 'もう1問（同じ症状）', onNext: () => symPractice(sy, q), onResult: (ok) => { if (ok) { cs(9).solved++; store(); } } });
  screen('🔍 ' + sy.title, () => search(q), ...view);
}

// ---------- 家一軒 ----------
// 家の状態：rooms[key] = { prob, wires, done }、sw = { 'living.s1': true }、brk = { main, 1, 2, 3 }
function newHouse() { const rooms = {}; ROOM_KEYS.forEach(k => { rooms[k] = { prob: roomProb(k), wires: null, done: false }; }); return { rooms, sw: {}, brk: { main: true, 1: true, 2: true, 3: true } }; }
function demoHouse(preset = {}) {
  const hs = newHouse();
  ROOM_KEYS.forEach(k => { const r = hs.rooms[k]; r.wires = r.prob.wires.concat(r.prob.solution); r.done = true; });
  Object.assign(hs.sw, preset.sw || { 'living.s1': true, 'kitchen.s1': true, 'bedroom.s1': true });
  return hs;
}
const houseDone = () => save.house ? ROOM_KEYS.filter(k => save.house.rooms[k].done).length : 0;
// 部屋の器具が今どうなっているか（ブレーカーとスイッチの状態から計算）
function roomState(hs, key) {
  const r = hs.rooms[key], k = ROOMS[key].circuit;
  if (!r.done) return null;
  const s = { ['B' + k]: hs.brk.main && hs.brk[k] };
  r.prob.parts.forEach(p => { if (p.type === 'switch' || p.type === 'sw3') s[p.id] = !!hs.sw[key + '.' + p.id]; });
  return solve(r.prob.parts, r.wires, s);
}
function houseWidget(hs, opt = {}) {
  const box = h('div', { cls: 'house' + (opt.still ? ' still' : '') });
  const draw = () => {
    box.innerHTML = '';
    const pb = h('div', { cls: 'hpanel' }, h('span', { cls: 'hpanel-t' }, '分電盤'));
    [['main', '主幹'], [1, '回路1'], [2, '回路2'], [3, '回路3']].forEach(([id, nm]) => {
      const on = hs.brk[id];
      pb.append(h('button', { cls: 'hbrk' + (on ? ' on' : '') + (id === 'main' ? ' main' : ''), 'aria-pressed': String(on), disabled: opt.still ? '' : null, on: { click: () => { hs.brk[id] = !hs.brk[id]; draw(); opt.onChange && opt.onChange(); } } },
        h('b', {}, nm), h('small', {}, on ? '入' : '切')));
    });
    const grid = h('div', { cls: 'hgrid' });
    ROOM_KEYS.forEach(key => {
      const R = ROOMS[key], r = hs.rooms[key], st = roomState(hs, key);
      const card = h('div', { cls: 'hroom r-' + key + (r.done ? ' done' : '') });
      const lit = st && st.lit.R1;
      card.append(h('div', { cls: 'hroom-h' }, h('b', {}, R.name), h('span', { cls: 'hcirc c' + R.circuit }, '回路' + R.circuit)));
      card.append(h('div', { cls: 'hlamp' + (lit ? ' on' : '') + (r.done ? '' : ' none') }, h('span', { cls: 'hbulb', 'aria-hidden': 'true' }), r.done ? (lit ? '点いている' : '消えている') : 'まだ配線していない'));
      if (r.done) {
        const row = h('div', { cls: 'hsw' });
        r.prob.parts.filter(p => p.type === 'switch' || p.type === 'sw3').forEach(p => {
          const id = key + '.' + p.id, on = !!hs.sw[id];
          row.append(h('button', { cls: 'hswb' + (on ? ' on' : ''), disabled: opt.still ? '' : null, on: { click: () => { hs.sw[id] = !hs.sw[id]; draw(); opt.onChange && opt.onChange(); } } },
            p.type === 'sw3' ? `${p.name.slice(0, 2)}の3路 ${on ? '0−3' : '0−1'}` : `スイッチ ${on ? '入' : '切'}`));
        });
        const outs = r.prob.parts.filter(p => p.type === 'outlet');
        if (outs.length) row.append(h('span', { cls: 'hout' + (outs.every(p => st.lit[p.id]) ? ' on' : '') }, 'コンセント' + (outs.length > 1 ? '×' + outs.length : '') + (outs.every(p => st.lit[p.id]) ? ' 使える' : ' 使えない')));
        card.append(row);
      }
      if (opt.onOpen) card.append(h('button', { cls: 'btn ' + (r.done ? 'small' : 'go small'), on: { click: () => opt.onOpen(key) } }, r.done ? '配線をやりなおす' : '配線する ›'));
      grid.append(card);
    });
    box.append(h('div', { cls: 'hroof', 'aria-hidden': 'true' }), pb, grid);
  };
  draw();
  return box;
}
function house() {
  if (!save.house) { save.house = newHouse(); store(); }
  const hs = save.house, nd = houseDone();
  const all = nd === ROOM_KEYS.length;
  const msg = all ? h('div', { cls: 'done' }, rich('家じゅう完成！ 分電盤のブレーカーや、部屋のスイッチをさわってみよう。回路を切ると、その回路の部屋だけ止まります。【主幹】を切ると家じゅう止まります。'))
    : h('p', { cls: 'guide' }, '部屋を選んで配線しよう。どの部屋も、分電盤から部屋のボックスまでは線が来ています。');
  screen('家一軒を配線する', () => chapter(7), h('p', { cls: 'counter' }, `${nd} / ${ROOM_KEYS.length} 部屋 完成`), msg,
    houseWidget(hs, { onOpen: (k) => houseRoom(k), onChange: store }),
    all ? h('div', { cls: 'actions' }, h('span'), h('button', { cls: 'btn', on: { click: () => { save.house = newHouse(); store(); house(); } } }, '新しい家（配置を変えて）')) : '');
}
function houseRoom(key) {
  const r = save.house.rooms[key], prob = JSON.parse(JSON.stringify(r.prob));
  const view = problemView(7, prob, {
    nextLabel: '家にもどる', onNext: house,
    onResult: (ok, first, bd) => { if (!ok) return; r.wires = bd.state.wires.map(w => ({ id: w.id, a: w.a, b: w.b, color: w.color, fixed: w.fixed })); if (!r.done) cs(7).solved++; r.done = true; store(); }
  });
  screen(`家一軒：${ROOMS[key].name}`, house, ...view);
}

// 線の道具バー：選んだ線をはずす／全部はずす。線があるときだけ出る
function wireBar(bd) {
  const txt = h('span', {});
  const one = h('button', { cls: 'btn danger', on: { click: () => bd.removeSelected() } }, 'この線をはずす');
  const all = h('button', { cls: 'btn', on: { click: () => bd.clearUser() } }, '全部はずす');
  const bar = h('div', { cls: 'wirebar', hidden: '' }, txt, one, all);
  bar.sync = () => {
    const st = bd.state, n = st.wires.filter(w => !w.fixed).length;
    if (!st.editable || (!n && !st.selWire)) { bar.hidden = true; return; }
    bar.hidden = false;
    one.hidden = !st.selWire; all.hidden = !!st.selWire;
    txt.textContent = st.selWire ? (st.color !== 'n' ? '線を選びました。色ボタンで色も変えられます' : '線を選びました') : '線をタップすると、1本ずつはずせます';
  };
  bd.on(bar.sync); bar.sync();
  return bar;
}
function colorBar(bd) {
  const cols = [['k', '黒'], ['w', '白'], ['r', '赤']];
  const bar = h('div', { cls: 'colors', role: 'radiogroup', 'aria-label': '電線の色' }, h('span', { cls: 'colors-l' }, '電線の色'));
  cols.forEach(([c, name]) => {
    const b = h('button', { cls: 'col' + (bd.state.color === c ? ' on' : ''), role: 'radio', 'aria-checked': String(bd.state.color === c), on: { click: () => { bd.setColor(c); bar.querySelectorAll('.col').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); } } },
      h('span', { cls: 'sw sw-' + c }), name);
    bar.append(b);
  });
  return bar;
}

// ---------- 練習・テスト共通：1問 ----------
function problemView(n, prob, ctx) {
  if (prob.kind === 'diag') return diagView(n, prob, ctx);
  const { onResult, nextLabel, onNext, testMode } = ctx;
  const wrap = [];
  wrap.push(h('div', { cls: 'goal' }, h('b', {}, prob.title), h('p', {}, rich(prob.text))));
  if (prob.tansen) wrap.push(tansen(prob.parts));
  if (prob.plan) wrap.push(houseWidget(demoHouse(), { still: true }));
  const quiz = prob.kind === 'quiz';
  let bd = null, host = null; const mt = {};
  if (!prob.noBoard) {
    host = h('div', { cls: 'board-host' }); wrap.push(host);
    bd = createBoard(host, prob, { locked: quiz, editable: !quiz, showLive: [3, 5, 6].includes(n), hideSim: quiz && prob.hide, probe: () => !!mt.m, onProbe: (t) => mt.m.probe(t) });
    if (prob.marks) bd.setProbes(prob.marks);
    if (prob.meter) { mt.m = meter(bd, prob.meter, () => {}); wrap.splice(wrap.indexOf(host) + 1, 0, mt.m.el); }
  }
  window.__cur = { prob, bd }; // 自動テスト用
  const fb = h('div', { cls: 'feedback', hidden: '', 'aria-live': 'polite' });
  const nextBtn = h('button', { cls: 'btn go', hidden: '', on: { click: onNext } }, nextLabel);
  let tries = 0, hintLv = 0, answered = false;
  const result = (ok) => { if (answered) return; answered = true; onResult(ok, tries === 1, bd); nextBtn.hidden = false; };
  if (quiz) {
    const ch = h('div', { cls: 'choices' });
    prob.choices.forEach((c, k) => ch.append(h('button', { cls: 'btn choice', on: { click: () => {
      if (answered) return; tries = 1;
      ch.querySelectorAll('button').forEach((b, j) => { b.classList.toggle('right', j === prob.answer); b.classList.toggle('wrong', j === k && k !== prob.answer); b.disabled = true; });
      fb.hidden = false; fb.className = 'feedback ' + (k === prob.answer ? 'ok' : 'ng'); fb.innerHTML = '';
      fb.append(h('b', {}, k === prob.answer ? '正解！' : 'ざんねん。答えは「' + prob.choices[prob.answer] + '」'), h('p', {}, prob.explain), bd && prob.parts.some(p => PARTS[p.type].sw) ? h('p', { cls: 'small' }, 'スイッチやブレーカーをタップして、ためしてみよう。') : '');
      if (bd) { bd.reveal(); bd.lock(false); }
      if (bd && prob.meterAfter && !mt.m) { mt.m = meter(bd, prob.meterAfter, () => {}); host.after(mt.m.el); fb.append(h('p', { cls: 'small' }, '盤面の下の道具で、ほかの端子も測ってみよう。')); }
      result(k === prob.answer);
    } } }, c)));
    wrap.push(ch, fb, h('div', { cls: 'actions' }, h('span'), nextBtn));
    return wrap;
  }
  const wbar = wireBar(bd);
  bd.on(() => { if (!answered && !fb.hidden && fb.classList.contains('ng')) { fb.hidden = true; } if (!answered) checkBtn.className = bd.state.wires.some(w => !w.fixed) ? 'btn go' : 'btn'; });
  if (prob.colors) wrap.push(colorBar(bd));
  wrap.push(wbar);
  const hintBtn = h('button', { cls: 'btn', on: { click: () => {
    hintLv++;
    fb.hidden = false; fb.className = 'feedback hint'; fb.innerHTML = '';
    if (hintLv <= 2) fb.append(h('b', {}, `ヒント ${hintLv}`), h('p', {}, prob.hints[hintLv - 1]));
    else { fb.append(h('b', {}, 'ヒント 3'), h('p', {}, '点線が、正しいつなぎ方の一例です。同じようにつないでみよう。')); bd.ghost(prob.solution); }
    if (hintLv >= 3) hintBtn.disabled = true;
  } } }, 'ヒント');
  if (testMode) hintBtn.hidden = true;
  const checkBtn = h('button', { cls: 'btn', on: { click: () => {
    if (answered && !testMode) return;
    tries++;
    const st = bd.state, r = check(st.parts, st.wires, prob.goal, prob.rules, { box: prob.box });
    fb.hidden = false; fb.innerHTML = '';
    if (r.ok) {
      fb.className = 'feedback ok';
      fb.append(h('b', {}, '正解！'), h('p', {}, okText(prob)), prob.parts.some(p => PARTS[p.type].sw) ? h('p', { cls: 'small' }, 'スイッチをタップして、点いたり消えたりするのを確かめてみよう。') : '');
      bd.mark(null); bd.ghost(null); result(true); checkBtn.hidden = true; hintBtn.hidden = true;
      // 練習では、お手本の配線とくらべられる（正しいつなぎ方は1つとは限らない）
      if (!testMode && prob.kind === 'build' && prob.solution && prob.solution.length) {
        const key = ws => ws.map(w => [w.a, w.b].sort().join('~')).sort().join('|');
        const fixedW = prob.wires || [], mine = st.wires.filter(w => !fixedW.some(f => f.id === w.id));
        const same = key(mine) === key(prob.solution);
        const host = h('div', { cls: 'board-host' });
        fb.append(h('p', { cls: 'small' }, same ? 'あなたのつなぎ方は、お手本と同じです。' : 'お手本とはちがうつなぎ方ですが、正解です。正しいつなぎ方は1つとは限りません。お手本とくらべてみよう。'));
        const d = h('details', { cls: 'model-ans' }, h('summary', {}, 'お手本のつなぎ方を見る'), host);
        d.addEventListener('toggle', () => { if (d.open && !host.firstChild) createBoard(host, Object.assign({}, prob, { wires: fixedW.concat(prob.solution) }), { locked: false, editable: false }); });
        fb.append(d);
      }
    } else {
      const pr = r.problems[0];
      fb.className = 'feedback ng';
      fb.append(h('b', {}, 'もう少し！'), h('p', {}, ngText(pr, prob, bd)));
      checkBtn.className = 'btn';
      if (pr.sw) bd.setSwitches(pr.sw);
      bd.mark(pr.bad);
      if (testMode) { result(false); checkBtn.hidden = true; fb.append(h('p', { cls: 'small' }, 'テストなので、この問題はここまで。練習でもう一度ためそう。')); }
    }
  } } }, '確かめる');
  wrap.push(fb, h('div', { cls: 'actions' }, hintBtn, checkBtn, nextBtn));
  return wrap;
}

const swName = (bd, id) => { const p = bd.state.parts.find(q => q.id === id) || {}; return p.type === 'brk' ? p.name + 'のブレーカー' : p.name || 'スイッチ'; };
const pName = (bd, id) => (bd.state.parts.find(p => p.id === id) || {}).name || '器具';
const swPos = (bd, id, on) => (bd.state.parts.find(p => p.id === id) || {}).type === 'sw3' ? (on ? '0−3' : '0−1') : (on ? '入' : '切');
function swDesc(bd, sw) { const k = Object.keys(sw); return k.length ? k.map(id => `${swName(bd, id)}が「${swPos(bd, id, sw[id])}」`).join('、') + 'のとき、' : ''; }
function ngText(pr, prob, bd) {
  const ac = prob.parts.some(p => p.type === 'ac');
  switch (pr.kind) {
    case 'short': return (ac ? 'ショートしています。黒と白が、器具を通らずにつながっています。' : 'ショートしています。＋と−が、豆電球を通らずにつながっています。') + (Object.keys(pr.sw).length ? swDesc(bd, pr.sw).replace(/のとき、$/, 'にすると起きます。') : '') + '赤く光っている線がその近道です。';
    case 'notlit': return swDesc(bd, pr.sw) + `${pName(bd, pr.pid)}が${prob.parts.find(p => p.id === pr.pid).type === 'outlet' ? '使えるはず' : '光るはず'}ですが、そうなっていません。電源から出て、もどってくる輪になっているかな。`;
    case 'stilllit': return swDesc(bd, pr.sw) + `${pName(bd, pr.pid)}は消えるはずですが、光っています。スイッチが輪の途中に入っているかな。`;
    case 'notoggle': return swDesc(bd, pr.sw) + `${swName(bd, pr.swk)}を切りかえても、${pName(bd, pr.pid)}が変わりません。3路スイッチの「0」に電源か電灯への線、「1」と「3」に渡り線がつながっているかな。`;
    case 'notmine': return swDesc(bd, pr.sw) + `${swName(bd, pr.swk)}を切りかえると、${pName(bd, pr.pid)}まで点いたり消えたりします。${swName(bd, pr.swk)}は${pName(bd, pr.pid)}とは関係ないはずです。`;
    case 'swOnWhite': return 'スイッチが白（もどる側）に入っています。電灯は点いたり消えたりしますが、スイッチを切っても電灯まで電気が来ています（赤く光る線）。スイッチは黒の側に入れます。';
    case 'lampW': return '電灯の受金側（W）に白がつながっていません。決まりで、受金には白（もどる側）をつなぎます。電灯のWには電源の白から来る線を、中心側にはスイッチからの帰り線をつなごう。';
    case 'outletW': return 'コンセントのWに白がつながっていません。Wは「白をつなぐ」印です。';
    case 'whiteMisuse': return '白い電線を、電気を送る側（黒の側）や帰り線に使っています。白は「もどる側」の目じるしです。このアプリでは、見まちがえないように白はもどる側だけに使います。線を選んで、色ボタンで色を変えよう。';
    case 'needWhite': return 'もどる側（電源の白につながる線）は、白い電線にします。赤く光っている線をタップして選び、色ボタンの「白」を押すと色が変わります。';
    case 'needBlack': return '電源の黒から出る線は、黒い電線にします。赤く光っている線をタップして選び、色ボタンの「黒」を押すと色が変わります。';
    case 'direct': return '器具どうしを直接つないでいる線があります（赤く光る線）。本物の家と同じように、どの線もボックス（点線の丸）の点を通してつなぎます。';
  }
  return 'もう一度見直そう。';
}
function okText(prob) {
  if (prob.box && Object.values(prob.goal).some(e => e.includes('x:'))) return '単線図のとおり、ボックスの中でつなげました。白→黒→渡り線→帰り線の順に引くと迷いにくくなります。';
  if (Object.values(prob.goal).some(e => e.includes('x:'))) return 'どちらの3路スイッチでも、点く・消えるが入れかわります。電源→3路の0→渡り線（1と3）→もう1つの3路の0→電灯、の道です。';
  if (prob.box) return '単線図のとおり、ボックスの中でつなげました。白→黒→帰り線の順に引くと迷いにくくなります。';
  if (prob.panel) return '決まりどおりです。その回路のブレーカーを「切」にすると、その部屋だけ電気が止まります。ブレーカーをタップして確かめてみよう。';
  if (prob.rules) return '決まりどおりです。黒でスイッチへ、スイッチから帰り線、白でもどる。';
  if (Object.values(prob.goal).some(e => e.includes('&&'))) return '1本道（直列）なので、両方「入」のときだけ輪がつながります。';
  if (Object.values(prob.goal).some(e => e.includes('||'))) return '分かれ道（並列）なので、どちらの道を通っても電気が流れます。';
  return '電気が＋から出て、−へもどる輪ができました。';
}

// ---------- 練習 ----------
function practice(n, i, last) {
  const prob = nextProblem(n, i, last);
  const view = problemView(n, prob, {
    nextLabel: 'つぎの問題', onNext: () => practice(n, i + 1, prob),
    onResult: (ok) => { if (!ok) return; cs(n).solved++; store(); counter.textContent = `正解した数：${cs(n).solved}`; showTest(); }
  });
  const counter = h('p', { cls: 'counter' }, `正解した数：${cs(n).solved}`);
  const toTest = h('button', { cls: 'step', hidden: '', on: { click: () => test(n) } }, h('b', {}, '③ 確認テストへ進む'), h('small', {}, '5問中4問で合格。練習はいつでも続けられます'));
  function showTest() { toTest.hidden = !(cs(n).solved >= 3 && !cs(n).passed); }
  showTest();
  screen(`第${n}章 練習`, () => chapter(n), counter, ...view, toTest);
}

// ---------- 確認テスト ----------
function test(n) {
  const C = CHAPTERS[n - 1], names = C.test.slice();
  let k = 0, score = 0;
  const rec = []; // ふりかえり用：1問ずつ（問題・正解したか・そのときの説明）
  const used = new Set(), tsig = (p) => gsig(p) + '|' + (p.text || '') + '|' + p.answer;
  const one = () => {
    let prob = C.gens[names[k]]();
    for (let t = 0; t < 20 && used.has(tsig(prob)); t++) prob = C.gens[names[k]](); // 同じ問題が2回出ないように
    used.add(tsig(prob));
    const view = problemView(n, prob, {
      testMode: true, nextLabel: k + 1 < names.length ? 'つぎの問題' : '結果を見る',
      onNext: () => { k++; if (k < names.length) one(); else end(); },
      onResult: (ok, first) => { if (ok && first) score++; setTimeout(() => { const fb = document.querySelector('.feedback'); rec.push({ prob, ok: ok && first, text: fb ? fb.innerText.replace(/テストなので、この問題はここまで。練習でもう一度ためそう。/, '').replace(/\n{2,}/g, '\n').trim() : '' }); }, 0); }
    });
    screen(`第${n}章 確認テスト ${k + 1}/${names.length}`, () => chapter(n), h('p', { cls: 'counter' }, '確かめるのは1回だけ。ヒントはありません。'), ...view);
  };
  const end = () => {
    const pass = score >= 4, s = cs(n);
    if (pass) s.passed = true; s.best = Math.max(s.best, score); store();
    const review = rec.map((r, i) => {
      const box = h('div', { cls: 'review-q ' + (r.ok ? 'ok' : 'ng') }, h('b', {}, `${i + 1}. ${r.ok ? '○' : '×'}　${r.prob.title || ''}`));
      if (!r.ok) {
        box.append(h('p', { cls: 'small' }, r.text));
        // 線を引く問題は、正しいつなぎ方の一例を盤面で見られる
        if (r.prob.solution && r.prob.kind === 'build') {
          const host = h('div', { cls: 'board-host' }), d = h('details', {}, h('summary', {}, '正しいつなぎ方の一例を見る'), host);
          d.addEventListener('toggle', () => { if (d.open && !host.firstChild) createBoard(host, Object.assign({}, r.prob, { wires: r.prob.wires.concat(r.prob.solution) }), { locked: false, editable: false }); });
          box.append(d);
        }
      }
      return box;
    });
    screen(`第${n}章 確認テスト`, () => chapter(n), h('div', { cls: 'result ' + (pass ? 'ok' : 'ng') }, h('p', { cls: 'score' }, `${score} / ${names.length}`), h('p', {}, pass ? (n < CHAPTERS.length ? '合格！ 次の章が開きました。' : '合格！ 電気の学校を全部終えました。おめでとう！') : 'あと少し。練習してから、もう一度ためそう。')),
      ...(rec.some(r => !r.ok) ? [h('p', { cls: 'small' }, 'ふりかえり（まちがえた問題は、そのときの説明つき）')] : []), ...review,
      pass && n < CHAPTERS.length ? h('button', { cls: 'step next-up', on: { click: () => chapter(n + 1) } }, h('span', { cls: 'next-label' }, '▶ つぎの章へ'), h('b', {}, `第${n + 1}章 ${CHAPTERS[n].title}`), h('small', {}, cs(n + 1).lesson ? '練習と確認テストへ' : '見てさわるから始めよう')) : null,
      h('div', { cls: 'actions' }, h('button', { cls: 'btn', on: { click: () => practice(n, 0, null) } }, '練習する'), h('button', { cls: 'btn' + (pass && n < CHAPTERS.length ? '' : ' primary'), on: { click: map } }, '章の地図へ')));
  };
  one();
}

// ---------- ことば ----------
// ことば：章ごとにまとめ、さがせるように。絵のあることばには「🖼 絵」
// ことばのよみ（漢字のことばを、ひらがなでもさがせるように）
const YOMI = { '輪（回路）': 'わ かいろ', '端子': 'たんし', 'ショート（短絡）': 'たんらく', '1本道（直列）': 'いっぽんみち ちょくれつ', '分かれ道（並列）': 'わかれみち へいれつ', '黒（非接地側）': 'くろ ひせっちがわ', '白（接地側）': 'しろ せっちがわ', '帰り線': 'かえりせん', '中心側': 'ちゅうしんがわ', '単線図': 'たんせんず', '複線図': 'ふくせんず', '3路スイッチ': 'さんろ', '渡り線': 'わたりせん', '4路スイッチ': 'よんろ', '分電盤': 'ぶんでんばん', '主幹': 'しゅかん', '漏電遮断器': 'ろうでんしゃだんき ろうでんぶれーかー', '回路': 'かいろ', '電流（A）': 'でんりゅう', '電力（W）': 'でんりょく', '電圧（V）': 'でんあつ', '検電器': 'けんでんき', '導通': 'どうつう', '故障診断': 'こしょうしんだん', '主任電気工事士': 'しゅにんでんきこうじし', '軽微な工事': 'けいびなこうじ', '電気工事業': 'でんきこうじぎょう', '電気工事士': 'でんきこうじし', '一般用電気工作物': 'いっぱんようでんきこうさくぶつ', '許容電流': 'きょようでんりゅう', '電圧降下': 'でんあつこうか', '絶縁抵抗': 'ぜつえんていこう', '接地工事': 'せっちこうじ', '自己保持': 'じこほじ', '差込形コネクタ': 'さしこみがた' };
const WORD_GROUPS = [['第1〜2章　電気の輪とスイッチ', ['輪（回路）', '端子', 'ショート（短絡）', 'スイッチ', '1本道（直列）', '分かれ道（並列）']],
  ['第3章　家の電気', ['100V', '黒（非接地側）', '白（接地側）', '帰り線', '受金（うけがね）', '中心側', 'W']],
  ['第4〜5章　部屋の配線と3路スイッチ', ['ジョイントボックス', '単線図', '複線図', '3路スイッチ', '渡り線', '4路スイッチ']],
  ['第6〜7章　分電盤と家一軒', ['分電盤', '主幹', 'ブレーカー', '漏電遮断器', '回路', '電流（A）', '電力（W）']],
  ['第8〜9章　測る道具と故障診断', ['電圧（V）', '検電器', 'テスター', '導通', '故障診断', '🔍症状からさがす']],
  ['電気工事士への道', ['電気工事士', '一般用電気工作物', 'リングスリーブ', '差込形コネクタ', '許容電流', '電圧降下', '絶縁抵抗', '接地工事', 'PSEマーク', '電気工事業', '主任電気工事士', '軽微な工事', '自己保持']]];
function words() {
  const input = h('input', { type: 'search', cls: 'search-in', placeholder: '例：ショート、ブレーカー', 'aria-label': 'ことばをさがす' });
  const list = h('div', {});
  const used = new Set(WORD_GROUPS.flatMap(g => g[1]));
  const groups = WORD_GROUPS.concat(WORDS.some(w => !used.has(w[0])) ? [['そのほか', WORDS.filter(w => !used.has(w[0])).map(w => w[0])]] : []);
  const item = (w) => { const ks = picsIn(w[0]); return [h('dt', {}, w[0], ...ks.map(k => [' ', h('button', { cls: 'pic-btn sm', on: { click: () => picPop(k) } }, '🖼 絵')])), h('dd', {}, w[1])]; };
  const run = () => {
    const q = kana(input.value.trim()); list.innerHTML = '';
    let n = 0;
    groups.forEach(([g, names]) => {
      const ws = names.map(nm => WORDS.find(w => w[0] === nm)).filter(Boolean).filter(w => !q || kana(w[0] + w[1] + (YOMI[w[0]] || '')).includes(q));
      if (!ws.length) return; n += ws.length;
      list.append(h('h3', { cls: 'road-h' }, g), h('dl', { cls: 'words' }, ws.map(item)));
    });
    if (!n) list.append(h('p', { cls: 'guide' }, '見つかりませんでした。ことばを短くしてみよう（ひらがなでもさがせます）。'));
  };
  input.addEventListener('input', run);
  screen('ことば', title, h('p', { cls: 'guide' }, 'アプリに出てくることばの意味です。文の中の点線のことばをタップしても、ここと同じ説明が出ます。'), h('div', { cls: 'search-box' }, h('span', { 'aria-hidden': 'true' }, '🔍'), input), list);
  run();
}

title();

// 点検用（画面を直接開くため。ふだんの動きには関係しない）
window.__dbg = { summaries, lastMinute, lesson, chapter, roadUnit, practice, ROAD, LESSONS, CHAPTERS, problemView, screen, diagFor, words, reviewScreen, roadMap };
