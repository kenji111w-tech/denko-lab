#!/bin/bash
# 公開の前に必ず流す：全モジュールの読みこみ（文法のまちがい）と、全テスト。
# 使い方：bash tools/check.sh   （何も問題がなければ最後に OK と出る）
cd "$(dirname "$0")/.." || exit 1
ng=0
node --check js/app.js || { echo "NG 読みこめない: js/app.js"; ng=1; }
for f in js/*.js; do
  [ "$f" = js/app.js ] && continue
  node --input-type=module -e "await import('./$f')" 2>/tmp/check_err.txt || { echo "NG 読みこめない: $f"; head -5 /tmp/check_err.txt; ng=1; }
done
for t in tests/test_*.mjs; do
  out=$(node "$t" 2>&1) || { echo "NG テストが止まった: $t"; echo "$out" | tail -5; ng=1; continue; }
  echo "$out" | grep -q "^NG \| [1-9][0-9]* bad\|bad [1-9]" && { echo "NG $t"; echo "$out" | grep "^NG \|bad" | head -5; ng=1; }
done
[ $ng = 0 ] && echo OK || { echo "まちがいがあります"; exit 1; }
