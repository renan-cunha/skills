#!/bin/sh
# Walks through a built course in headless Chrome, as six made-up students, and writes what
# every screen showed. It finds script errors, buttons that lead nowhere and screens that come
# out empty: things the checks in node cannot see.
#   sh walk.sh <offline html from build.js> <out folder> [case ...]
# Cases (all six when none is named): fresh seed seedfail alldone going sets. They are
# described at the top of walk/state.js. For each one it prints the number of screens and any
# error, and writes <out folder>/<case>.txt with the screens one after another. Run it before
# and after a change to the engine and `diff` the two folders: the walk is the same every time,
# so any difference is the change.
# Needs Google Chrome or Chromium (set CHROME to its path if it is not found) and python3.
HERE=$(cd "$(dirname "$0")" && pwd)
if [ $# -lt 2 ]; then echo "usage: sh walk.sh <offline html> <out folder> [case ...]"; exit 2; fi
SRC="$1"; OUT="$2"; shift 2
if [ $# -eq 0 ]; then set -- fresh seed seedfail alldone going sets; fi
if [ -z "$CHROME" ]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" "/Applications/Chromium.app/Contents/MacOS/Chromium" "$(command -v google-chrome)" "$(command -v chromium)" "$(command -v chromium-browser)"; do
    if [ -n "$c" ] && [ -x "$c" ]; then CHROME="$c"; break; fi
  done
fi
if [ -z "$CHROME" ]; then echo "Chrome not found: set CHROME to its path"; exit 2; fi
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
python3 - "$HERE" "$SRC" "$OUT" <<'PY' || exit 1
import sys
HERE, SRC, OUT = sys.argv[1:4]
src = open(SRC, encoding='utf-8').read()
mark = '<script data-file="sync.js">'
if src.count(mark) != 1: sys.exit("this is not an offline file written by build.js: " + SRC)
state = open(HERE + '/walk/state.js', encoding='utf-8').read()
walk = open(HERE + '/walk/walk.js', encoding='utf-8').read()
src = src.replace(mark, '<script>\n' + state + '\n</script>\n' + mark)
src = src.replace('</body>', '<script>' + walk + '</script></body>')
open(OUT + '/page.html', 'w', encoding='utf-8').write(src)
PY
FAIL=0
for CASE in "$@"; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --window-size=1200,900 --virtual-time-budget=20000 --user-data-dir="$OUT/prof-$CASE" --dump-dom "file://$OUT/page.html#$CASE" 2>/dev/null | python3 -c "
import sys,re,html,json
case,out=sys.argv[1],sys.argv[2]
d=sys.stdin.read(); m=re.search(r'<pre id=\"probe\"[^>]*>(.*?)</pre>',d,re.S)
if not m: print(case+': the page did not finish (no result)'); sys.exit(1)
p=json.loads(html.unescape(m.group(1)))
open(out+'/'+case+'.txt','w',encoding='utf-8').write('\n'.join(p['snaps']))
bad=p['errors'] or p['error']
print(case+': '+str(p['n'])+' screens'+(', FAILED: '+str(p['error'] or p['errors']) if bad else ', no errors'))
sys.exit(1 if bad else 0)" "$CASE" "$OUT" || FAIL=1
done
exit $FAIL
