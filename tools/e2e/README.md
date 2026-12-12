# 画面の通し試験（Playwright）

先に `bash tools/e2e/serve.sh`（http://localhost:8770 で配信）。そのあと：

- `python3 tools/e2e/play.py` … 新しい保存で第1〜9章を順に：練習（1問目はわざとまちがえる）→確認テスト合格。線の問題で「1本ぬいても正解」にならないか、正しく解いて不正解にならないか
- `python3 tools/e2e/dprac.py` … 分野別練習で同じ問題が続かないか
- `python3 tools/e2e/dmock.py` … ミニ模試42回・全範囲の模試で、同じ問題の重なりがないか
- `python3 tools/e2e/road_all.py` … 電気工事士への道の全単元の画面
- `python3 tools/e2e/drev.py big` / `normal` … 文字大きい／ふつうで、全画面にはみ出し・undefined・エラーがないか（数分かかる）

章や単元をふやしたら、各スクリプトの章の数（range(1,10) など）と保存データの章の配列を直す。
- `python3 tools/e2e/tap44.py [しぼりこみ]` … 押せる所が44px未満のものを出す（pic-btn sm・hswb・ことばのリンクは ::after で44pxあるので除く）
- `python3 tools/e2e/wsel.py` … 第3〜7章の練習でお手本の線を引き、各線の30%・50%・70%の所を押して、その線が選ばれるか（端子・部品の近くはのぞく）
