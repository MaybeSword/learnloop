#!/bin/bash
# Double-click this file on a Mac to start LearnLoop in your web browser.
cd "$(dirname "$0")/site" || { echo "The site folder is missing."; read -r -p "Press Return to close."; exit 1; }
PORT=8765
echo "Starting LearnLoop..."
echo "Your browser should open at http://localhost:$PORT"
echo ""
echo "Keep this window open while you use LearnLoop."
echo "To stop it, close this window or press Control-C."
( sleep 2 && open "http://localhost:$PORT" ) >/dev/null 2>&1 &
if command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  python -m http.server "$PORT"
else
  echo ""
  echo "Python was not found on this computer."
  echo "Install it for free from https://www.python.org/downloads/ then double-click this file again."
  read -r -p "Press Return to close."
fi
