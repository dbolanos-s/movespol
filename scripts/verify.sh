#!/usr/bin/env bash
# Verificación local de la Fase 1. No requiere hardware, Firebase ni claves.
cd "$(dirname "$0")/.."
fallos=0
ok()   { echo "  OK   $1"; }
fail() { echo "  FALLA $1"; fallos=$((fallos+1)); }
echo "== Git y secretos =="
git rev-parse --git-dir >/dev/null 2>&1 && ok "repositorio git" || fail "no es un repositorio git"
if git rev-parse --git-dir >/dev/null 2>&1; then
  git check-ignore -q backend/.env && ok ".env ignorado" || fail ".env NO está ignorado"
  git check-ignore -q web-servicios-generales/.env.local && ok ".env.local ignorado" || fail ".env.local NO está ignorado"
  sec=$( { git ls-files; git ls-files --others --exclude-standard; } | grep -E '(^|/)\.env($|\.)|serviceAccount|firebase-adminsdk|\.pem$|\.key$|google-services\.json|GoogleService-Info\.plist' | grep -v '\.env\.example$' || true)
  [ -z "$sec" ] && ok "sin archivos de secretos rastreables" || fail "posibles secretos: $sec"
  if git grep -nE 'AIza[0-9A-Za-z_-]{35}' -- . ':!*.lock' >/dev/null 2>&1; then fail "hay algo parecido a una clave de Google en el código"; else ok "sin claves de Google en el código"; fi
fi
echo "== Backend =="
npm --prefix backend test --silent >/tmp/v_backend.log 2>&1 && ok "pruebas del backend" || { fail "pruebas del backend (ver /tmp/v_backend.log)"; }
echo "== Web =="
npm --prefix web-servicios-generales test --silent >/tmp/v_web.log 2>&1 && ok "pruebas de React" || fail "pruebas de React (ver /tmp/v_web.log)"
npm --prefix web-servicios-generales run build --silent >/tmp/v_webb.log 2>&1 && ok "build de React" || fail "build de React (ver /tmp/v_webb.log)"
echo "== Herramientas opcionales =="
command -v flutter >/dev/null && ok "flutter: $(flutter --version 2>/dev/null | head -1)" || echo "  --   flutter no instalado"
(command -v pio >/dev/null || [ -x "$HOME/.venvs/pio/bin/pio" ]) && ok "PlatformIO disponible" || echo "  --   PlatformIO no instalado"
[ -d vision-paradas/.venv ] && ok "venv de visión creado" || echo "  --   vision-paradas/.venv no creado"
echo
[ $fallos -eq 0 ] && echo "Resultado: TODO OK" || { echo "Resultado: $fallos fallo(s)"; exit 1; }
