---
name: commit
description: Crea un commit con mensaje en formato Conventional Commits, tras pasar la skill check.
  Úsala cuando te pidan hacer commit de los cambios.
---
Haz el commit en este orden:
1. Ejecuta siempre la skill `check`, sin excepciones, aunque los cambios parezcan triviales. Si
   algo falla, no hagas el commit: muestra el primer error y para.
2. Revisa los cambios con `git status` y `git diff` (también `--staged`). Añade al índice solo los
   archivos relacionados con el cambio, por nombre; nunca `git add -A` ni `git add .`. No incluyas
   archivos con secretos (`.env`, claves, credenciales).
3. Escribe el mensaje con Conventional Commits: `tipo(ámbito): descripción`.
   - Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`.
   - Ámbito opcional: `backend`, `frontend`, `guides`, etc.
   - Descripción en español, en minúscula, en imperativo o presente, sin punto final y de 72
     caracteres como máximo en la primera línea.
   - Cambio incompatible: añade `!` tras el tipo/ámbito y un pie `BREAKING CHANGE: ...`.
   - Si hace falta contexto, deja una línea en blanco y un cuerpo que explique el porqué.
   - Si los cambios mezclan varios tipos o ámbitos, propón dividirlos en commits separados.
4. Termina el mensaje con la línea de atribución que indique el sistema para los commits.
5. Haz el commit con `git commit` (pasa el mensaje con un heredoc). No uses `--no-verify` ni
   `--amend`, y no hagas `push` salvo que te lo pidan.
6. Cierra con el hash y el mensaje del commit (`git log -1 --oneline`).
