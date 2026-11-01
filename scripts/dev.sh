#!/usr/bin/env bash
# Inicia backend (3000) y React (5173). Ctrl+C detiene ambos.
set -euo pipefail
cd "$(dirname "$0")/.."
npm --prefix backend run dev &
B=$!
npm --prefix web-servicios-generales run dev &
W=$!
trap 'kill $B $W 2>/dev/null || true' INT TERM EXIT
wait
