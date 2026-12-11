#!/bin/bash
# Insider One Interview Copilot: double-click to start on macOS.
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "Node.js is not installed."
  echo "Install the LTS version from https://nodejs.org, then double-click this file again."
  open "https://nodejs.org"
  read -r -p "Press Enter to close..."
  exit 1
fi

if [ ! -f .env.local ]; then
  echo ""
  echo "Optional: paste a Gemini API key to enable live AI."
  echo "Press Enter to skip: the prepared briefs and offline mode still work."
  read -r -p "Gemini API key: " KEY
  if [ -n "$KEY" ]; then
    printf 'GEMINI_API_KEY="%s"\n' "$KEY" > .env.local
    echo "Saved to .env.local"
  fi
fi

if [ ! -d node_modules ]; then
  echo ""
  echo "First run: installing packages (1-3 minutes)..."
  npm install || { read -r -p "Install failed. Press Enter to close..."; exit 1; }
fi

echo ""
echo "Starting the app at http://localhost:3000"
echo "Keep this window open during the demo. Close it to stop the app."
(sleep 6 && open "http://localhost:3000") &
npm run dev
