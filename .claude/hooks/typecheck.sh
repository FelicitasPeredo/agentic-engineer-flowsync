#!/usr/bin/env bash
# Hook Stop: comprueba tipos solo de las carpetas con cambios (backend/ y/o frontend/).
input=$(cat)
case "$input" in
  *'"stop_hook_active":true'*|*'"stop_hook_active": true'*) exit 0 ;;
esac

cd "$CLAUDE_PROJECT_DIR" || exit 0

failed=0
check() { # $1 = carpeta, $2... = comando
  local dir=$1; shift
  [ -n "$(git status --porcelain -- "$dir")" ] || return 0
  local out
  out=$(cd "$dir" && "$@" 2>&1) || {
    printf '%s\n' "$out" | tail -30 >&2
    echo "El $dir no compila: arréglalo antes de terminar." >&2
    failed=1
  }
}

check backend npm run typecheck
check frontend npx tsc -b

[ "$failed" -eq 0 ] || exit 2
