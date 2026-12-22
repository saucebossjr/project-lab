#!/bin/bash
# Runs the Gym Log tests in headless Chrome against a local server. Needs Google Chrome and python3.
# Uses a throwaway browser profile, so it never touches your real data.
HERE="$(cd "$(dirname "$0")" && pwd)"
PORT=$((20000 + RANDOM % 20000)); PROF=$(mktemp -d); RES="$PROF/result.txt"
python3 "$HERE/server.py" $PORT "$RES" & SRV=$!
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --user-data-dir="$PROF/chrome" \
  "http://127.0.0.1:$PORT/tests/harness.html" >/dev/null 2>&1 & CH=$!
trap 'kill $SRV $CH 2>/dev/null; pkill -f "user-data-dir=$PROF/chrome" 2>/dev/null; rm -rf "$PROF"' EXIT
for i in $(seq 1 120); do [ -s "$RES" ] && break; sleep 1; done
if [ -s "$RES" ]; then cat "$RES"; echo; grep -q 'RESULT: ALL PASSED' "$RES"; exit $?; fi
echo "Timed out waiting for the tests."; exit 2
