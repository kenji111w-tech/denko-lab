# 電気の学校：tools/e2e のテストを1回で全部走らせ、1行ずつ結果をまとめる
# 使い方：python3 tools/e2e/all.py      （サーバーは serve.sh で自動で立てる）
import subprocess, re, sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
subprocess.run(['bash', os.path.join(HERE, 'serve.sh')], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True); time.sleep(1)  # サーバーが出力の口をにぎったままにならないように
U = 'http://127.0.0.1:8770/'
TESTS = [  # （名前, コマンド, 制限時間[秒]）
  ('play   章を通して遊ぶ', ['python3', 'tools/e2e/play.py'], 600),
  ('road   電気工事士への道', ['python3', 'tools/e2e/road_all.py'], 600),
  ('drev   画面のくずれ（ふつう）', ['python3', 'tools/e2e/drev.py', 'normal'], 600),
  ('drevB  画面のくずれ（大きい）', ['python3', 'tools/e2e/drev.py', 'big'], 600),
  ('dprac  試験練習の重なり', ['python3', 'tools/e2e/dprac.py'], 600),
  ('dmock  模試の重なり', ['python3', 'tools/e2e/dmock.py'], 600),
  ('cprac  章の練習の重なり', ['node', 'tools/e2e/cprac.mjs'], 300),
  ('back   もどるの総点検', ['python3', 'tools/e2e/back.py', U, '電気の学校', '2'], 600),
  ('lay    練習・試験練習の画面', ['python3', 'tools/e2e/layout.py'], 600),
  ('layT   確認テストの画面', ['python3', 'tools/e2e/layout_test.py'], 600),
  ('layM   模試の画面', ['python3', 'tools/e2e/layout_mock.py'], 600),
  ('layX   症状さがし・復習・家一軒', ['python3', 'tools/e2e/layout_more.py'], 600),
]
def judge(out, code):
  # キュッポ工房のバー（github.io）は作業場所から読み込めない。その読み込み失敗だけは数えない
  out = re.sub(r"'?(error: )?Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED'?,? ?", '', out)
  if code != 0 or 'Traceback' in out: return False, 'エラーで止まった'
  bad = []
  for m in re.finditer(r"errs \[(.*?)\]", out):
    if m.group(1).strip(): bad.append('errs')
  for m in re.finditer(r'"nbad": (\d+)', out):
    if int(m.group(1)): bad.append('nbad')
  for m in re.finditer(r"\bbad \[(.*?)\]", out):
    if m.group(1).strip(): bad.append('bad')
  for m in re.finditer(r"probs (\d+)", out):
    if int(m.group(1)): bad.append('probs')
  for m in re.finditer(r"まずいもの (\d+)", out):
    if int(m.group(1)): bad.append('まずいもの')
  for m in re.finditer(r"続けて同じ (\d+)\s+3問以内に同じ (\d+)", out):
    if int(m.group(1)) or int(m.group(2)): bad.append('重なり')
  return (not bad), ','.join(sorted(set(bad))) or 'ok'
ok = ng = 0
for name, cmd, t in TESTS:
  t0 = time.time()
  try:
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=t); out, code = p.stdout + p.stderr, p.returncode
  except subprocess.TimeoutExpired:
    out, code = 'timeout', 1
  good, why = judge(out, code)
  ok += good; ng += (not good)
  last = [l for l in out.strip().splitlines() if l.strip()][-1:] or ['']
  print(f"{'OK' if good else 'NG'}  {name}  {int(time.time()-t0)}秒  {why}  | {last[0][:80]}", flush=True)
print(f'OK {ok} / NG {ng}')
sys.exit(1 if ng else 0)
