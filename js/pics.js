// 道具・材料・器具の絵（このアプリのために描いたもの。写真や他の本の絵は使っていない）
// 形をイメージするための簡単な絵。メーカーや製品によって形・色はちがう
const W = (body) => `<svg viewBox="0 0 240 150" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
const METAL = '#9aa5b1', DARK = '#3d4752', GRIP = '#4f7cac', COPPER = '#c8803a', LINE = 'stroke="#2b333b" stroke-width="2" stroke-linejoin="round"';

export const PICS = {
  'ケーブルストリッパ': {
    note: 'ペンチのような形。刃の部分に、電線の太さごとの穴（1.6・2.0 など）があり、はさんで引くと被覆がむける。',
    svg: W(`<path d="M120 70 L230 40 L232 56 L126 82 Z" fill="${GRIP}" ${LINE}/><path d="M120 80 L230 112 L228 128 L118 92 Z" fill="${GRIP}" ${LINE}/>
      <circle cx="118" cy="76" r="9" fill="${METAL}" ${LINE}/><path d="M112 70 L20 58 L18 74 L110 78 Z" fill="${METAL}" ${LINE}/><path d="M112 82 L20 94 L18 78 L110 74 Z" fill="${METAL}" ${LINE}/>
      <circle cx="40" cy="76" r="4" fill="#fff" ${LINE}/><circle cx="60" cy="76" r="5" fill="#fff" ${LINE}/><circle cx="82" cy="76" r="6" fill="#fff" ${LINE}/>
      <text x="40" y="112" font-size="11" text-anchor="middle">1.6</text><text x="60" y="112" font-size="11" text-anchor="middle">2.0</text><text x="82" y="112" font-size="11" text-anchor="middle">2.6</text>
      <path d="M40 104 L40 84 M60 104 L60 84 M82 104 L82 85" stroke="#888" stroke-dasharray="2 2"/>`)
  },
  'リングスリーブ用圧着工具': {
    note: '長い2本の柄を握って、先の歯（ダイス）でリングスリーブをつぶす。歯に「○・小・中」などの印があり、つぶすとスリーブに同じ印（刻印）が付く。',
    svg: W(`<path d="M110 66 L232 46 L234 62 L114 80 Z" fill="${GRIP}" ${LINE}/><path d="M110 84 L232 104 L230 120 L112 94 Z" fill="${GRIP}" ${LINE}/>
      <circle cx="108" cy="78" r="9" fill="${METAL}" ${LINE}/><rect x="16" y="50" width="92" height="22" rx="6" fill="${METAL}" ${LINE}/><rect x="16" y="82" width="92" height="22" rx="6" fill="${METAL}" ${LINE}/>
      <path d="M30 72 a6 6 0 0 0 12 0 M56 72 a7 7 0 0 0 14 0 M82 72 a8 8 0 0 0 16 0" fill="#fff" ${LINE}/>
      <text x="36" y="64" font-size="11" text-anchor="middle">○</text><text x="63" y="64" font-size="11" text-anchor="middle">小</text><text x="90" y="64" font-size="11" text-anchor="middle">中</text>`)
  },
  'リングスリーブ': {
    note: '銅の小さな筒。電線を何本かまとめて差し込み、圧着工具でつぶして接続する。大きさは「小・中・大」。',
    svg: W(`<rect x="90" y="40" width="60" height="44" rx="6" fill="${COPPER}" ${LINE}/><ellipse cx="120" cy="40" rx="30" ry="9" fill="#e3a868" ${LINE}/><ellipse cx="120" cy="40" rx="20" ry="5" fill="#7a4a1c"/>
      <text x="120" y="70" font-size="16" text-anchor="middle" fill="#fff" font-weight="bold">小</text>
      <path d="M104 84 L98 130 M120 84 L120 130 M136 84 L142 130" stroke="#d33" stroke-width="5" stroke-linecap="round"/><path d="M98 130 L96 146 M120 130 L120 146 M142 130 L144 146" stroke="#e6e6e6" stroke-width="5" stroke-linecap="round"/>`)
  },
  '呼び線挿入器': {
    note: '丸いケースに長いワイヤー（通線ワイヤー）が巻いてある。先を管に押し込んで反対側まで通し、電線を結んで引っぱる。',
    svg: W(`<circle cx="80" cy="80" r="56" fill="#f2c14e" ${LINE}/><circle cx="80" cy="80" r="40" fill="#fff6d8" ${LINE}/><circle cx="80" cy="80" r="10" fill="${DARK}"/>
      <path d="M124 44 C170 30 190 60 230 50" fill="none" stroke="${DARK}" stroke-width="4"/><circle cx="230" cy="50" r="5" fill="${DARK}"/><path d="M60 60 a28 28 0 1 0 40 0" fill="none" stroke="#c9a33a" stroke-width="3" stroke-dasharray="4 3"/>`)
  },
  '呼び線': {
    note: '空の管に先に通しておく線（鉄線など）。あとでこの線に電線を結んで引き込む。',
    svg: W(`<rect x="10" y="60" width="220" height="30" rx="15" fill="#d9dde2" ${LINE}/><path d="M0 75 L200 75" stroke="${DARK}" stroke-width="3"/>
      <path d="M200 75 c10 -12 24 -12 24 0 c0 12 -14 12 -24 0" fill="none" stroke="${DARK}" stroke-width="3"/><path d="M224 75 L240 72 M224 75 L240 80" stroke="#d33" stroke-width="4"/>
      <text x="120" y="120" font-size="12" text-anchor="middle">管の中に通しておく線</text>`)
  },
  '合成樹脂管用カッタ': {
    note: 'はさみのように握る。管を受け台にのせ、上から大きな刃で少しずつ切る。塩ビの電線管（VE管）やPF管・CD管を切る。',
    svg: W(`<path d="M30 60 L80 60 L80 104 L30 104 Z" fill="${METAL}" ${LINE}/><circle cx="55" cy="88" r="20" fill="#bcc7d3" ${LINE}/><circle cx="55" cy="88" r="13" fill="#fbfaf6" ${LINE}/>
      <path d="M22 62 C30 30 70 22 96 40 L84 58 C68 46 46 48 38 66 Z" fill="#dfe5ea" ${LINE}/><circle cx="96" cy="60" r="7" fill="${DARK}"/>
      <path d="M96 56 L230 30 L232 46 L100 66 Z" fill="${GRIP}" ${LINE}/><path d="M80 96 L230 112 L228 128 L80 106 Z" fill="${GRIP}" ${LINE}/>
      <text x="55" y="134" font-size="11" text-anchor="middle">管</text><text x="60" y="22" font-size="11" text-anchor="middle">刃</text>`)
  },
  'リーマ': {
    note: '先がとがった円すい形で、みぞ（刃）がある。切った管の口に差し込んで回し、内側のバリ（とがり）を取る。ハンドル（クリックボール）に付けて回す。',
    svg: W(`<path d="M70 75 L150 50 L150 100 Z" fill="${METAL}" ${LINE}/><path d="M90 69 L150 60 M100 75 L150 75 M90 81 L150 90" stroke="#5b6670" stroke-width="2"/>
      <rect x="150" y="66" width="30" height="18" fill="${DARK}"/><path d="M180 75 L200 75 L200 30 L230 30" fill="none" stroke="${DARK}" stroke-width="6" stroke-linejoin="round"/><rect x="222" y="18" width="14" height="24" rx="4" fill="${GRIP}"/>
      <path d="M200 75 L200 120 L216 120" fill="none" stroke="${DARK}" stroke-width="6"/><rect x="10" y="62" width="50" height="26" fill="none" stroke="#999" stroke-dasharray="4 3"/><text x="35" y="106" font-size="11" text-anchor="middle">管の口</text>`)
  },
  'パイプベンダ': {
    note: '長い柄の先に、管をかける曲がった受け（フック）がある。金属管をかけて柄を倒し、決まった丸みで曲げる。',
    svg: W(`<path d="M20 120 L120 120 C150 120 170 100 180 70" fill="none" stroke="#bcc7d3" stroke-width="12" stroke-linecap="round"/><path d="M20 120 L120 120 C150 120 170 100 180 70" fill="none" stroke="#7f8a96" stroke-width="2"/>
      <path d="M110 108 a26 26 0 1 0 52 -8" fill="none" stroke="${DARK}" stroke-width="7"/><path d="M150 96 L214 18" stroke="${DARK}" stroke-width="8" stroke-linecap="round"/><text x="60" y="140" font-size="11" text-anchor="middle">金属管</text>`)
  },
  'ノックアウトパンチャ': {
    note: 'ボルトに、上下2つの丸い刃（押し刃と受け刃）を付ける。金属の板やボックスをはさんで締めると、丸い穴があく。',
    svg: W(`<rect x="30" y="68" width="180" height="12" fill="#d9dde2" ${LINE}/><path d="M118 20 L122 20 L122 130 L118 130 Z" fill="${DARK}"/>
      <path d="M95 48 L145 48 L140 68 L100 68 Z" fill="${METAL}" ${LINE}/><path d="M95 100 L145 100 L140 80 L100 80 Z" fill="${METAL}" ${LINE}/><rect x="108" y="24" width="24" height="16" fill="${GRIP}" ${LINE}/>
      <text x="200" y="60" font-size="11" text-anchor="end">押し刃</text><text x="200" y="112" font-size="11" text-anchor="end">受け刃</text><text x="40" y="96" font-size="11">板</text>`)
  },
  'CD管': {
    note: 'オレンジ色の、じゃばらで曲げられる管。燃えにくくする性質（自己消火性）がないので、基本はコンクリートに埋めて使う。',
    svg: W(`<path d="M10 75 C60 30 120 120 230 60" fill="none" stroke="#e8731a" stroke-width="34" stroke-linecap="round"/><path d="M10 75 C60 30 120 120 230 60" fill="none" stroke="#ffb06b" stroke-width="34" stroke-dasharray="3 7"/>`)
  },
  'PF管': {
    note: 'じゃばらで曲げられる管。CD管とちがって自己消火性がある。色はグレーやクリーム系など。',
    svg: W(`<path d="M10 75 C60 30 120 120 230 60" fill="none" stroke="#9fa6ad" stroke-width="34" stroke-linecap="round"/><path d="M10 75 C60 30 120 120 230 60" fill="none" stroke="#d3d7db" stroke-width="34" stroke-dasharray="3 7"/>`)
  },
  '差込形コネクタ': {
    note: '小さな透明のケースに、電線を差し込む穴が並んでいる。被覆をはいだ心線を、先が見えるまで差し込むだけで接続できる。',
    svg: W(`<rect x="70" y="30" width="100" height="54" rx="8" fill="#e8f1fb" ${LINE}/><rect x="80" y="38" width="80" height="16" fill="#f5c542" opacity=".7"/>
      <path d="M90 84 L90 140 M120 84 L120 140 M150 84 L150 140" stroke="#d33" stroke-width="8"/><path d="M90 84 L90 46 M120 84 L120 46 M150 84 L150 46" stroke="${COPPER}" stroke-width="3"/>
      <text x="200" y="50" font-size="11" text-anchor="middle">心線の先が</text><text x="200" y="64" font-size="11" text-anchor="middle">見える</text>`)
  },
  '引掛形コンセント': {
    note: '差し込む穴が円弧（カーブ）の形をしている。差し込んで右に回すと、抜けなくなる。',
    svg: W(`<circle cx="120" cy="75" r="56" fill="#f4f4f0" ${LINE}/><path d="M88 52 A42 42 0 0 1 112 40" fill="none" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/>
      <path d="M152 98 A42 42 0 0 1 128 110" fill="none" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/><path d="M84 102 L96 108" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/>
      <path d="M180 40 a40 40 0 0 1 10 30" fill="none" stroke="#2a7" stroke-width="3" marker-end="url(#ar)"/><defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#2a7"/></marker></defs>`)
  },
  '位置表示灯内蔵スイッチ': {
    note: '壁のスイッチに小さなランプが付いている。スイッチが「切」のときに光るので、暗い所でもスイッチの場所がわかる（ほたるスイッチ）。',
    svg: W(`<rect x="70" y="10" width="100" height="130" rx="10" fill="#f4f4f0" ${LINE}/><rect x="92" y="34" width="56" height="82" rx="6" fill="#fff" ${LINE}/>
      <path d="M92 75 L148 75" stroke="#ccc"/><circle cx="120" cy="96" r="6" fill="#4ce07a"/><circle cx="120" cy="96" r="12" fill="#4ce07a" opacity=".3"/><text x="200" y="100" font-size="11" text-anchor="middle">切のとき</text><text x="200" y="114" font-size="11" text-anchor="middle">光る</text>`)
  },
  '自動点滅器': {
    note: '小さな箱の上に、明るさを感じる窓がある。暗くなると照明を点け、明るくなると消す。外灯などに使う。',
    svg: W(`<rect x="80" y="50" width="80" height="80" rx="8" fill="#eef0f2" ${LINE}/><ellipse cx="120" cy="50" rx="26" ry="10" fill="#9fd3ff" ${LINE}/>
      <circle cx="40" cy="34" r="14" fill="#ffd34d"/><path d="M40 10 L40 16 M16 34 L22 34 M58 34 L64 34 M23 17 L27 21 M57 17 L53 21" stroke="#ffd34d" stroke-width="3"/>
      <path d="M208 22 a16 16 0 1 0 12 26 a12 12 0 1 1 -12 -26" fill="#5a6a8a"/>`)
  },
  'タイムスイッチ': {
    note: '時計の文字盤が付いた箱。決めた時刻になると、自動で入れたり切ったりする。',
    svg: W(`<rect x="60" y="15" width="120" height="120" rx="10" fill="#eef0f2" ${LINE}/><circle cx="120" cy="75" r="44" fill="#fff" ${LINE}/>
      <path d="M120 75 L120 44 M120 75 L144 86" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/><path d="M120 31 L120 37 M164 75 L158 75 M120 119 L120 113 M76 75 L82 75" stroke="${DARK}" stroke-width="3"/>`)
  },
  'ランプレセプタクル': {
    note: '丸い台の上に、電球をねじこむ口金の受け口がある。台の中の2つのねじに、心線を右まわりに巻き付けて締める。',
    svg: W(`<ellipse cx="120" cy="110" rx="80" ry="24" fill="#f4f4f0" ${LINE}/><rect x="90" y="40" width="60" height="70" fill="#f4f4f0" ${LINE}/><ellipse cx="120" cy="40" rx="30" ry="10" fill="#e7e7e0" ${LINE}/>
      <ellipse cx="120" cy="40" rx="18" ry="6" fill="#c9b37a"/><circle cx="72" cy="112" r="6" fill="${METAL}" ${LINE}/><circle cx="168" cy="112" r="6" fill="${METAL}" ${LINE}/>`)
  },
  '電磁接触器': {
    note: '四角い箱の中にコイル（電磁石）と接点がある。コイルに電流を流すと接点が閉じて、電動機などの大きな電流を入り切りする。',
    svg: W(`<rect x="60" y="15" width="120" height="120" rx="6" fill="#eef0f2" ${LINE}/><rect x="80" y="55" width="80" height="40" rx="4" fill="#fff" ${LINE}/>
      <text x="120" y="80" font-size="13" text-anchor="middle">MC</text>${[80, 110, 140].map(x => `<circle cx="${x + 10}" cy="30" r="6" fill="${METAL}" ${LINE}/><circle cx="${x + 10}" cy="120" r="6" fill="${METAL}" ${LINE}/>`).join('')}
      <text x="40" y="34" font-size="10" text-anchor="middle">電源</text><text x="40" y="124" font-size="10" text-anchor="middle">負荷</text>`)
  },
  '熱動継電器': {
    note: '電磁接触器の下に付ける小さな箱。電流の目もり（ダイヤル）とリセットボタンがある。過負荷が続くと働く（サーマルリレー）。',
    svg: W(`<rect x="60" y="30" width="120" height="90" rx="6" fill="#eef0f2" ${LINE}/><circle cx="100" cy="75" r="18" fill="#fff" ${LINE}/><path d="M100 75 L110 62" stroke="#d33" stroke-width="3"/>
      <rect x="140" y="62" width="24" height="26" rx="4" fill="#3b7dd8" ${LINE}/><text x="152" y="104" font-size="10" text-anchor="middle">リセット</text><text x="100" y="110" font-size="10" text-anchor="middle">電流の目もり</text>`)
  },
  '押しボタンスイッチ': {
    note: '押して操作するボタン。起動用はふつう緑色（押すと閉じる a接点）、停止用はふつう赤色（押すと開く b接点）。',
    svg: W(`<rect x="40" y="40" width="160" height="80" rx="10" fill="#eef0f2" ${LINE}/><circle cx="85" cy="80" r="22" fill="#2fa65a" ${LINE}/><circle cx="155" cy="80" r="22" fill="#d9363e" ${LINE}/>
      <text x="85" y="135" font-size="12" text-anchor="middle">起動</text><text x="155" y="135" font-size="12" text-anchor="middle">停止</text>`)
  },
  '検電器': {
    note: 'ペンのような形。先を電線や端子に当てると、電圧がかかっていれば光ったり音が鳴ったりする。電気が来ているかを確かめる道具。',
    svg: W(`<path d="M40 110 L170 44 L186 60 L56 126 Z" fill="#f2c14e" ${LINE}/><path d="M170 44 L210 24 L216 34 L186 60 Z" fill="#e9eef3" ${LINE}/><path d="M210 24 L232 14 L226 30 Z" fill="${DARK}"/>
      <circle cx="198" cy="34" r="12" fill="#ff5a4e" opacity=".35"/><circle cx="198" cy="34" r="5" fill="#ff5a4e"/><rect x="60" y="96" width="40" height="10" fill="${DARK}" transform="rotate(-27 80 101)"/>`)
  },
  'テスター': {
    note: '箱の画面に数字が出て、ダイヤルで「電圧」「導通」などを選ぶ。赤と黒の2本の棒（テストリード）を2か所に当てて測る（回路計）。',
    svg: W(`<rect x="40" y="10" width="100" height="130" rx="10" fill="#f2c14e" ${LINE}/><rect x="54" y="22" width="72" height="34" rx="4" fill="#cfe3d0" ${LINE}/><text x="90" y="46" font-size="18" text-anchor="middle" font-family="monospace">100.2</text>
      <circle cx="90" cy="96" r="22" fill="#fff" ${LINE}/><path d="M90 96 L90 76" stroke="${DARK}" stroke-width="5" stroke-linecap="round"/><text x="90" y="132" font-size="10" text-anchor="middle">V ・ 導通</text>
      <path d="M140 110 C170 110 170 60 200 50" fill="none" stroke="#d33" stroke-width="4"/><path d="M140 120 C180 125 190 100 210 96" fill="none" stroke="${DARK}" stroke-width="4"/><path d="M200 50 L230 40" stroke="#d33" stroke-width="6" stroke-linecap="round"/><path d="M210 96 L234 90" stroke="${DARK}" stroke-width="6" stroke-linecap="round"/>`)
  },
  'ジョイントボックス': {
    note: '天井裏などに置く、ふた付きの箱。電線どうしのつなぎ目（リングスリーブや差込形コネクタ）を、この中に収める。',
    svg: W(`<ellipse cx="120" cy="90" rx="80" ry="34" fill="#e9eef3" ${LINE}/><rect x="40" y="60" width="160" height="30" fill="#e9eef3"/><path d="M40 60 L40 90 M200 60 L200 90" ${LINE}/><ellipse cx="120" cy="60" rx="80" ry="30" fill="#f6f8fa" ${LINE}/>
      <path d="M0 80 L44 80 M196 80 L240 80 M90 112 L80 146 M150 112 L160 146" stroke="#d9d9d9" stroke-width="9" stroke-linecap="round"/><text x="120" y="64" font-size="12" text-anchor="middle">ふた</text>`)
  },
  'クランプ形電流計': {
    note: '先にカニのはさみのような輪（クランプ）がある。電線を1本だけはさむと、回路を切らずに電流が測れる。',
    svg: W(`<rect x="70" y="60" width="70" height="86" rx="10" fill="#f2c14e" ${LINE}/><rect x="80" y="72" width="50" height="24" rx="3" fill="#cfe3d0" ${LINE}/><text x="105" y="90" font-size="14" text-anchor="middle" font-family="monospace">8.5A</text>
      <path d="M78 60 C60 10 150 -6 150 40 C150 56 140 60 132 60" fill="none" stroke="${DARK}" stroke-width="12" stroke-linecap="round"/><path d="M0 34 L240 34" stroke="#d33" stroke-width="6"/>`)
  },
  '絶縁抵抗計': {
    note: '目もり（MΩ）のある箱に、測るための線が付いている。電線と大地の間などの絶縁抵抗を測る（メガーともいう）。',
    svg: W(`<rect x="40" y="16" width="120" height="120" rx="10" fill="#eef0f2" ${LINE}/><path d="M60 70 A40 40 0 0 1 140 70" fill="#fff" ${LINE}/><path d="M100 70 L124 42" stroke="#d33" stroke-width="3"/>
      <text x="82" y="66" font-size="11" text-anchor="middle">MΩ</text><rect x="70" y="96" width="60" height="22" rx="5" fill="#3b7dd8" ${LINE}/><text x="100" y="111" font-size="11" text-anchor="middle" fill="#fff">測定</text>
      <path d="M160 60 C190 60 200 40 230 40" fill="none" stroke="#d33" stroke-width="4"/><path d="M160 100 C190 100 200 120 230 120" fill="none" stroke="${DARK}" stroke-width="4"/>`)
  },
  '接地抵抗計': {
    note: '箱から長い線が何本か出ている。補助の電極を地面に打ち込んで、接地極と大地の間の抵抗（接地抵抗）を測る（アーステスタ）。',
    svg: W(`<rect x="14" y="20" width="70" height="60" rx="8" fill="#eef0f2" ${LINE}/><text x="49" y="56" font-size="16" text-anchor="middle">Ω</text><path d="M0 112 L240 112" stroke="#8a6a44" stroke-width="3"/>
      <path d="M110 98 L110 140 M165 98 L165 140 M220 98 L220 140" stroke="${DARK}" stroke-width="5"/>
      <path d="M84 40 C100 40 104 70 110 98" fill="none" stroke="#2a7" stroke-width="3"/><path d="M84 52 C130 52 155 70 165 98" fill="none" stroke="#e0a020" stroke-width="3"/><path d="M84 64 C170 56 210 70 220 98" fill="none" stroke="#d33" stroke-width="3"/>
      <text x="110" y="150" font-size="9" text-anchor="middle">接地極</text><text x="192" y="150" font-size="9" text-anchor="middle">補助の電極</text>`)
  },
  '分電盤': {
    note: '家の電気の入口にある箱。大もとのブレーカー（主幹）と、部屋ごとの回路のブレーカーが並んでいる。',
    svg: W(`<rect x="20" y="10" width="200" height="130" rx="8" fill="#f6f8fa" ${LINE}/><rect x="34" y="30" width="44" height="80" rx="4" fill="#e9eef3" ${LINE}/><rect x="48" y="52" width="16" height="26" rx="3" fill="${DARK}"/><text x="56" y="128" font-size="10" text-anchor="middle">主幹</text>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${92 + i * 24}" y="40" width="20" height="60" rx="3" fill="#e9eef3" ${LINE}/><rect x="${97 + i * 24}" y="58" width="10" height="16" rx="2" fill="${DARK}"/>`).join('')}<text x="150" y="128" font-size="10" text-anchor="middle">回路ごとのブレーカー</text>`)
  },
  '配線用遮断器': {
    note: 'レバーの付いた小さな箱（ブレーカー）。電流が流れすぎたりショートしたりすると、自動で「切」になって回路を止める。',
    svg: W(`<rect x="80" y="10" width="80" height="130" rx="8" fill="#f6f8fa" ${LINE}/><rect x="104" y="50" width="32" height="50" rx="4" fill="#e9eef3" ${LINE}/><rect x="110" y="54" width="20" height="24" rx="3" fill="${DARK}"/>
      <text x="120" y="40" font-size="11" text-anchor="middle">入</text><text x="120" y="118" font-size="11" text-anchor="middle">切</text><text x="120" y="134" font-size="10" text-anchor="middle">20A</text>`)
  },
  '漏電遮断器': {
    note: '分電盤の中の箱（漏電ブレーカー）。家の配線や電気製品が漏電したとき、それを感知して自動で電気を切る。つまみ（入・切）と、動きを確かめるためのテスト用のボタン（テスト装置）が付いている。',
    svg: W(`<rect x="56" y="10" width="128" height="130" rx="8" fill="#f6f8fa" ${LINE}/><rect x="80" y="50" width="32" height="50" rx="4" fill="#e9eef3" ${LINE}/><rect x="86" y="54" width="20" height="24" rx="3" fill="${DARK}"/>
      <text x="96" y="40" font-size="11" text-anchor="middle">入</text><text x="96" y="118" font-size="11" text-anchor="middle">切</text>
      <circle cx="152" cy="66" r="11" fill="#e9eef3" ${LINE}/><circle cx="152" cy="66" r="5" fill="${METAL}"/><text x="152" y="94" font-size="10" text-anchor="middle">テスト</text>`)
  },
  '3路スイッチ': {
    note: '見た目はふつうのスイッチと同じだが、裏の端子が3つ（0・1・3）ある。2か所で同じ電灯を点けたり消したりするときに使う。',
    svg: W(`<rect x="30" y="20" width="80" height="110" rx="8" fill="#f4f4f0" ${LINE}/><rect x="48" y="40" width="44" height="70" rx="5" fill="#fff" ${LINE}/><path d="M48 75 L92 75" stroke="#ccc"/><text x="70" y="148" font-size="10" text-anchor="middle">表</text>
      <rect x="140" y="20" width="80" height="110" rx="8" fill="#e9eef3" ${LINE}/>${[['0', 50], ['1', 80], ['3', 110]].map(([t, y]) => `<circle cx="164" cy="${y}" r="7" fill="${METAL}" ${LINE}/><text x="196" y="${y + 4}" font-size="13" text-anchor="middle">${t}</text>`).join('')}<text x="180" y="148" font-size="10" text-anchor="middle">裏（端子3つ）</text>`)
  },
  '区分開閉器（PAS）': {
    note: '引込柱（構内の最初の電柱）の上に付ける、灰色の箱形の開閉器。下からひもやレバーで入り切りする。構内で地絡が起きると開いて、まわりの停電（波及事故）を防ぐ。',
    svg: W(`<rect x="112" y="0" width="16" height="150" fill="#b9b3a8" ${LINE}/><rect x="60" y="40" width="120" height="50" rx="6" fill="#d7dce1" ${LINE}/>
      ${[80, 120, 160].map(x => `<rect x="${x - 5}" y="18" width="10" height="22" rx="3" fill="#8a6a44"/><path d="M${x} 18 L${x} 6" stroke="${DARK}" stroke-width="3"/>`).join('')}
      <path d="M170 90 L170 140" stroke="${DARK}" stroke-width="2" stroke-dasharray="4 3"/><circle cx="170" cy="142" r="4" fill="${DARK}"/><text x="40" y="70" font-size="11" text-anchor="middle">PAS</text><text x="100" y="140" font-size="10" text-anchor="end" fill="#555">引込柱</text>`)
  },
  'キュービクル': {
    note: '金属の大きな箱（たんすのような形）。中に、遮断器・変圧器・コンデンサなど高圧で受電する機器がまとめて入っている。扉があり、外箱は接地されている。',
    svg: W(`<rect x="40" y="16" width="160" height="124" rx="4" fill="#cfd6dc" ${LINE}/><path d="M93 16 L93 140 M147 16 L147 140" ${LINE}/>
      ${[66, 120, 174].map(x => `<circle cx="${x + 18}" cy="78" r="3" fill="${DARK}"/>${[30, 38, 46].map(y => `<path d="M${x - 16} ${y} L${x + 16} ${y}" stroke="#7f8a96" stroke-width="3"/>`).join('')}`).join('')}<rect x="34" y="136" width="172" height="8" fill="#9aa5b1" ${LINE}/>`)
  },
  '真空遮断器': {
    note: '箱の前に、3本の筒（真空バルブ）が並ぶ遮断器（VCB）。事故のときの大きな電流を切ることができる。',
    svg: W(`<rect x="50" y="20" width="140" height="110" rx="6" fill="#d7dce1" ${LINE}/>${[85, 120, 155].map(x => `<rect x="${x - 10}" y="34" width="20" height="56" rx="8" fill="#f1e7c9" ${LINE}/>`).join('')}
      <rect x="70" y="100" width="40" height="20" rx="4" fill="#2fa65a" ${LINE}/><rect x="130" y="100" width="40" height="20" rx="4" fill="#d9363e" ${LINE}/><text x="90" y="114" font-size="10" text-anchor="middle" fill="#fff">入</text><text x="150" y="114" font-size="10" text-anchor="middle" fill="#fff">切</text>`)
  },
  '断路器': {
    note: '碍子（白い絶縁物）の上に、開け閉めできる金属の刃が3つ並ぶ（DS）。電気が来ている電路を切りはなす（分離する）ための開閉器。電流を切るための消弧室がないので、電流が流れていないときに操作する。',
    svg: W(`<rect x="20" y="118" width="200" height="12" fill="#9aa5b1" ${LINE}/>${[60, 120, 180].map((x, i) => `<rect x="${x - 26}" y="80" width="12" height="38" rx="4" fill="#f4f4f0" ${LINE}/><rect x="${x + 14}" y="80" width="12" height="38" rx="4" fill="#f4f4f0" ${LINE}/>
      <path d="M${x - 20} 80 L${i === 1 ? x - 6 : x + 20} ${i === 1 ? 30 : 76}" stroke="${METAL}" stroke-width="6" stroke-linecap="round"/>`).join('')}<text x="120" y="22" font-size="10" text-anchor="middle">開いた刃</text>`)
  },
  '変圧器': {
    note: '箱の上に碍子（ブッシング）が並び、横に放熱のひだが付いている。高い電圧（6,600 Vなど）を、使える低い電圧（100 V・200 V）に下げる。',
    svg: W(`<rect x="60" y="40" width="120" height="96" rx="4" fill="#b9c4ce" ${LINE}/>${[44, 50, 56, 182, 188, 194].map(x => `<rect x="${x}" y="52" width="4" height="74" fill="#9aa5b1"/>`).join('')}
      ${[85, 120, 155].map(x => `<rect x="${x - 6}" y="12" width="12" height="28" rx="4" fill="#f4f4f0" ${LINE}/>`).join('')}<text x="120" y="96" font-size="12" text-anchor="middle">6600 V → 200 V</text>`)
  },
  '進相コンデンサ': {
    note: '箱形の機器で、上に端子の碍子が付いている（SC）。力率をよくするために使い、ふつう直列リアクトルと組み合わせる。',
    svg: W(`<rect x="70" y="44" width="100" height="92" rx="4" fill="#d7dce1" ${LINE}/>${[95, 120, 145].map(x => `<rect x="${x - 6}" y="18" width="12" height="26" rx="4" fill="#f4f4f0" ${LINE}/>`).join('')}<text x="120" y="96" font-size="14" text-anchor="middle">SC</text>`)
  },
  '計器用変流器': {
    note: '高圧の回路の電流を、測りやすい小さな電流（5 Aなど）に変える器具（CT）。高圧の線を通し、二次側の端子に電流計や継電器をつなぐ。',
    svg: W(`<rect x="80" y="40" width="80" height="70" rx="6" fill="#4f6b8a" ${LINE}/><circle cx="120" cy="75" r="16" fill="#fbfaf6" ${LINE}/><path d="M10 75 L230 75" stroke="#d33" stroke-width="6"/>
      <circle cx="104" cy="122" r="5" fill="${METAL}" ${LINE}/><circle cx="136" cy="122" r="5" fill="${METAL}" ${LINE}/><text x="104" y="142" font-size="10" text-anchor="middle">k</text><text x="136" y="142" font-size="10" text-anchor="middle">l</text><text x="200" y="66" font-size="10" text-anchor="middle">高圧の線</text>`)
  },
  '計器用変圧器': {
    note: '高圧の電圧（6,600 Vなど）を、測りやすい110 Vに下げる小さな変圧器（VT）。二次側に電圧計や継電器をつなぐ。',
    svg: W(`<rect x="76" y="50" width="88" height="80" rx="6" fill="#4f6b8a" ${LINE}/>${[100, 140].map(x => `<rect x="${x - 6}" y="20" width="12" height="30" rx="4" fill="#f4f4f0" ${LINE}/>`).join('')}
      <text x="120" y="96" font-size="11" text-anchor="middle" fill="#fff">6600/110 V</text><circle cx="100" cy="140" r="5" fill="${METAL}" ${LINE}/><circle cx="140" cy="140" r="5" fill="${METAL}" ${LINE}/>`)
  },
  '接地工事': {
    note: '洗濯機のような金属の外箱を、接地線で地面の中の接地極とつなぐ。漏電したとき、電気を地面へ逃がして、人に電流が流れにくくする。300V以下の機器はD種（接地抵抗100Ω以下、0.5秒以内に切れる漏電遮断器があれば500Ω以下）。',
    svg: W(`<path d="M0 112 L240 112" stroke="#8a6a44" stroke-width="3"/><rect x="0" y="113" width="240" height="37" fill="#e8dcc4"/>
      <rect x="30" y="36" width="74" height="76" rx="6" fill="#eef0f2" ${LINE}/><circle cx="67" cy="78" r="20" fill="#dfe8f1" ${LINE}/><rect x="40" y="44" width="30" height="8" rx="2" fill="${METAL}"/>
      <path d="M104 96 L150 96 L150 140" fill="none" stroke="#2f8a3a" stroke-width="4"/><rect x="144" y="118" width="12" height="30" fill="${COPPER}" ${LINE}/>
      <text x="160" y="104" font-size="11" fill="#2f8a3a">接地線</text><text x="162" y="136" font-size="11">接地極</text>
      <path d="M104 88 L142 88 L142 132" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 3"/><path d="M137 128 L142 138 L147 128 Z" fill="#c0392b"/><text x="112" y="74" font-size="11" fill="#c0392b">もれた電気を地面へ</text>
      <text x="67" y="30" font-size="11" text-anchor="middle">金属の外箱</text>`)
  }
};
// 文の中にある名前（長いものを先に）を見つける。「呼び線挿入器」の中の「呼び線」などは数えない
// ほかの呼び方（文の中でこの名前が出たら、右の絵を出す）
const ALIAS = { '漏電ブレーカー': '漏電遮断器', 'ブレーカー': '配線用遮断器', 'サーマルリレー': '熱動継電器', 'メガー': '絶縁抵抗計', 'アーステスタ': '接地抵抗計', '回路計': 'テスター', 'ほたるスイッチ': '位置表示灯内蔵スイッチ', 'PAS': '区分開閉器（PAS）', '区分開閉器': '区分開閉器（PAS）', 'VCB': '真空遮断器', 'DS（': '断路器', 'SC（': '進相コンデンサ' };
// 絵とちがう物（名前の一部が同じでも絵を出さない）
const SKIP = ['高圧検電器'];
const KEYS = [...Object.keys(PICS), ...Object.keys(ALIAS), ...SKIP].sort((a, b) => b.length - a.length);
export function picsIn(text) {
  const found = []; let rest = text;
  for (const k of KEYS) { const at = rest.indexOf(k); if (at < 0) continue; if (SKIP.includes(k)) { rest = rest.split(k).join('□'.repeat(k.length)); continue; } const c = ALIAS[k] || k; const f = found.find(x => x.c === c); if (f) f.at = Math.min(f.at, at); else found.push({ c, at }); rest = rest.split(k).join('□'.repeat(k.length)); }
  return found.sort((a, b) => a.at - b.at).map(x => x.c);
}
