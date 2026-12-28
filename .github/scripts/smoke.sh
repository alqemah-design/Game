#!/usr/bin/env bash
# Smoke test on an Android emulator: install, launch, create a child, reach Home, open a game.
# Prints on-screen text and small screenshots (base64, between markers) into the log for review.
set -uo pipefail
APK=$(ls out/*.apk | head -1)
PKG=com.alqemah.kidsbrain
fail() {
  echo "::error::$1"
  echo "== uiautomator says:"; adb shell uiautomator dump /sdcard/ui.xml 2>&1 | tail -3
  echo "== accessibility animation scales:"; adb shell settings get global animator_duration_scale
  shot failure
  adb logcat -d -s ReactNativeJS:V AndroidRuntime:E ExpoModulesCore:E | tail -150; exit 1
}

dump() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb shell cat /sdcard/ui.xml > ui.xml 2>/dev/null; }
texts() { dump; python3 - <<'PY'
import re, html
x = open('ui.xml', encoding='utf-8').read()
seen = []
for a, b in re.findall(r'text="([^"]*)"[^>]*content-desc="([^"]*)"', x):
    for v in (a, b):
        v = html.unescape(v).strip()
        if v and v not in seen: seen.append(v)
print(' | '.join(seen[:60]))
PY
}
tap() { # tap the first element whose text or content-desc contains $1
  dump
  local xy; xy=$(python3 - "$1" <<'PY'
import re, sys, html
want = sys.argv[1]
x = open('ui.xml', encoding='utf-8').read()
for node in re.findall(r'<node [^>]*>', x):
    t = html.unescape(' '.join(re.findall(r'(?:text|content-desc)="([^"]*)"', node)))
    if want in t:
        b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node)
        if b:
            x1, y1, x2, y2 = map(int, b.groups()); print((x1 + x2) // 2, (y1 + y2) // 2); break
PY
)
  [ -n "$xy" ] || fail "could not find '$1' on screen"
  adb shell input tap $xy; sleep "${2:-3}"
}
center_of() { # centre of the element whose content-desc is exactly $1 (uses the last dump)
  python3 - "$1" <<'PY'
import re, sys, html
want = sys.argv[1]
x = open('ui.xml', encoding='utf-8').read()
for node in re.findall(r'<node [^>]*>', x):
    d = re.search(r'content-desc="([^"]*)"', node)
    if d and html.unescape(d.group(1)) == want:
        b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node)
        x1, y1, x2, y2 = map(int, b.groups()); print((x1 + x2) // 2, (y1 + y2) // 2); break
PY
}
drag_exact() { # drag the element labelled exactly $1 onto the one labelled exactly $2
  dump
  local a b; a=$(center_of "$1"); b=$(center_of "$2")
  [ -n "$a" ] || fail "could not find exactly '$1'"
  [ -n "$b" ] || fail "could not find exactly '$2'"
  adb shell input swipe $a $b 900; sleep "${3:-1}"
}
tap_exact() { # tap the element whose content-desc is exactly $1
  dump
  local xy; xy=$(python3 - "$1" <<'PY'
import re, sys, html
want = sys.argv[1]
x = open('ui.xml', encoding='utf-8').read()
for node in re.findall(r'<node [^>]*>', x):
    d = re.search(r'content-desc="([^"]*)"', node)
    if d and html.unescape(d.group(1)) == want:
        b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', node)
        x1, y1, x2, y2 = map(int, b.groups()); print((x1 + x2) // 2, (y1 + y2) // 2); break
PY
)
  [ -n "$xy" ] || fail "could not find exactly '$1'"
  adb shell input tap $xy; sleep "${2:-1}"
}
pieces() { # shape pieces still to place ("نجمة، أخضر"), i.e. labels with a comma that are not slots
  dump; python3 - <<'PY'
import re, html
x = open('ui.xml', encoding='utf-8').read()
labels = [html.unescape(d) for d in re.findall(r'content-desc="([^"]*)"', x)]
slots = {l.split(': ', 1)[1] for l in labels if l.startswith('مكان الشكل: ')}
for l in labels:
    if '، ' in l and ':' not in l and l in slots: print(l)
PY
}
shot() { # $1 = name
  adb exec-out screencap -p > "$1.png"
  if command -v convert >/dev/null; then convert "$1.png" -resize 360x "$1.s.png" && mv "$1.s.png" "$1.png"; fi
  echo "===SHOT-BEGIN $1==="; base64 -w 100 "$1.png"; echo "===SHOT-END $1==="
}
alive() { adb shell pidof "$PKG" >/dev/null || fail "app is not running (crash?) at: $1"; }
wait_for() { # wait until $1 is on screen (emulators can be slow on a cold start)
  local t0=$SECONDS
  while (( SECONDS - t0 < ${2:-90} )); do
    dump; grep -q "$1" ui.xml && { sleep 2; return 0; }
    adb shell pidof "$PKG" >/dev/null || fail "app is not running while waiting for '$1'"
    sleep 3
  done
  fail "'$1' did not appear within ${2:-90}s"
}

adb install -r "$APK" || fail "install failed"
adb logcat -c
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null
wait_for "اكتب اسمك هنا" 120; alive "launch"
echo "startup to welcome screen: ${SECONDS}s since script start"
echo "== WELCOME: $(texts)"; shot welcome

tap "اكتب اسمك هنا" 2; adb shell input text "Sara"; sleep 1; adb shell input keyevent 111; sleep 1
tap "هيا نلعب" 2; wait_for "ملصقاتي"; alive "after creating the child"
echo "== HOME: $(texts)"; shot home

tap "مطابقة الأشكال" 2; wait_for "أعد الشرح"; alive "opening a game"
echo "== GAME INTRO: $(texts)"; shot intro
grep -q "وأفلته فوق مكانه" ui.xml || fail "the owl's instructions are not visible on the intro"
tap "هيا نلعب" 2; wait_for "اسحب كل شكل إلى مكانه"; alive "starting the game"
echo "== GAME BOARD: $(texts)"; shot board

# Play the whole first level (3 rounds): drag each piece onto its matching outline.
for round in 1 2 3; do
  for i in 1 2 3 4 5 6 7 8; do
    p=$(pieces | head -1); [ -z "$p" ] && break
    drag_exact "$p" "مكان الشكل: $p" 1
  done
  sleep 2; alive "round $round"
done
wait_for "أكملت المستوى" 20
echo "== LEVEL COMPLETE: $(texts)"; shot success
grep -q "من 3 نجوم" ui.xml || fail "stars are not visible on the success screen"
tap "المستوى التالي" 3; alive "next level"

adb shell input keyevent 4; sleep 3; alive "back to home"
adb shell am force-stop "$PKG"; sleep 2
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null; wait_for "ملصقاتي" 120; alive "relaunch"
echo "== AFTER RELAUNCH (should be Home with Sara, not the welcome screen): $(texts)"
texts | grep -q "Sara" || fail "child profile was not kept after a restart"

echo "== JS errors in logcat:"; adb logcat -d -s ReactNativeJS:E AndroidRuntime:E | tail -40
echo "SMOKE TEST PASSED"
