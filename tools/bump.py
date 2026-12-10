#!/usr/bin/env python3
"""版を上げる：python3 tools/bump.py 2026.12.11-7
APP_VERSION と、index.html・各 js の読み込みにつける「?v=版」を全部そろえる。
（GitHub Pages は10分キャッシュするので、版の印で新旧のファイルがまざらないようにする）"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
ver = sys.argv[1]
assert re.fullmatch(r'[0-9A-Za-z.\-]+', ver), ver
app = root / 'js/app.js'
s = app.read_text(); s = re.sub(r"APP_VERSION = '[^']*'", f"APP_VERSION = '{ver}'", s); app.write_text(s)
for f in list((root / 'js').glob('*.js')):
    s = f.read_text()
    s = re.sub(r"(from\s+'\./[A-Za-z0-9_]+\.js)(\?v=[^']*)?'", lambda m: f"{m.group(1)}?v={ver}'", s)
    f.write_text(s)
h = root / 'index.html'; s = h.read_text()
s = re.sub(r'(href="css/style\.css)(\?v=[^"]*)?"', lambda m: f'{m.group(1)}?v={ver}"', s)
s = re.sub(r'(src="js/app\.js)(\?v=[^"]*)?"', lambda m: f'{m.group(1)}?v={ver}"', s)
h.write_text(s)
print('version', ver)
