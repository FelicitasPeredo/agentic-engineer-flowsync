#!/usr/bin/env bash
# Hook PostToolUse (Write|Edit): formatea con Prettier el archivo del backend que se acaba de editar.
input=$(cat)

# Extrae tool_input.file_path del JSON con node (no hay jq en todas las máquinas).
file=$(printf '%s' "$input" | node -e '
let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
  try { process.stdout.write(JSON.parse(s).tool_input?.file_path ?? "") } catch {}
})')
[ -n "$file" ] || exit 0

# Normaliza a ruta POSIX relativa al proyecto (en Windows llega como C:\...\backend\...).
bs=$(printf '\134')
file=${file//"$bs"//}
root=${CLAUDE_PROJECT_DIR//"$bs"//}
rel=${file#"$root"/}
case "$rel" in
  backend/*) ;;
  *) exit 0 ;;
esac

cd "$CLAUDE_PROJECT_DIR/backend" || exit 0
[ -f "$file" ] || [ -f "${rel#backend/}" ] || exit 0

# --ignore-unknown salta tipos que Prettier no entiende; respeta .prettierignore.
out=$(npx --no-install prettier --write --ignore-unknown "${rel#backend/}" 2>&1) || {
  printf '%s\n' "$out" | tail -20 >&2
  exit 2
}
exit 0
