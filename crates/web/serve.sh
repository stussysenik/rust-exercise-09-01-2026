#!/usr/bin/env bash
# Serve the web app locally.
# Usage: ./serve.sh [port]

PORT="${1:-8080}"
DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Serving Decision Workbench at http://localhost:${PORT}"
echo "Press Ctrl+C to stop."

if command -v python3 &>/dev/null; then
  cd "$DIR" && python3 -m http.server "$PORT"
elif command -v npx &>/dev/null; then
  npx --yes serve -l "$PORT" "$DIR"
else
  echo "Error: need python3 or npx to serve."
  exit 1
fi
