#!/bin/bash
# Double-click to see the site on this Mac, and on a phone on the same Wi-Fi. Nothing is uploaded.
cd "$(dirname "$0")" || exit 1
PORT=8321
while nc -z localhost "$PORT" 2>/dev/null; do PORT=$((PORT + 1)); done
IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null)
echo
echo "  On this Mac:       http://localhost:$PORT"
[ -n "$IP" ] && echo "  On your phone:     http://$IP:$PORT   (same Wi-Fi)"
echo
echo "  While this window is open, anyone on the same Wi-Fi who has that address can see the site."
echo "  Close this window when you have finished."
echo
(sleep 1; open "http://localhost:$PORT") &
# Apple's own python3 is only a placeholder until the developer tools are installed, so fall back to ruby.
PY=$(command -v python3)
if [ -n "$PY" ] && { [ "$PY" != /usr/bin/python3 ] || xcode-select -p >/dev/null 2>&1; }; then
  exec "$PY" -c "
import http.server as h
h.SimpleHTTPRequestHandler.extensions_map.update({'.webp': 'image/webp', '.js': 'text/javascript', '.woff2': 'font/woff2'})
h.ThreadingHTTPServer(('0.0.0.0', $PORT), h.SimpleHTTPRequestHandler).serve_forever()"
fi
exec ruby -run -e httpd . -p "$PORT"
