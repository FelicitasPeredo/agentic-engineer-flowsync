# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estructura

FlowSync son dos proyectos npm independientes, sin `package.json` en la raíz: `backend/` (API AdonisJS 7, Lucid, SQLite) y `frontend/` (React 19, Vite). Cada comando se ejecuta desde su carpeta. Los commits siguen Conventional Commits con la descripción en español.

## Comandos

### Backend (`backend/`)

```bash
npm install
cp .env.example .env && node ace generate:key   # primera vez
node ace migration:run                          # crea tmp/db.sqlite3 y regenera database/schema.ts
npm run dev          # servidor con HMR en http://localhost:3333
npm run lint         # eslint
npm run format       # prettier --write
npm run typecheck    # tsc --noEmit
npm run build
npm test             # Japa, todas las suites
node ace test functional                                   # una suite (unit | functional)
node ace test --files="tests/functional/auth.spec.ts"      # un fichero
node ace test --tests="título exacto del test"             # un test
```

Todavía no hay ningún spec: solo existe `tests/bootstrap.ts`. Los specs van en `tests/unit/**/*.spec.ts` o `tests/functional/**/*.spec.ts`; el servidor HTTP solo se arranca para la suite funcional.

### Frontend (`frontend/`)

```bash
npm install
npm run dev
npm run build        # tsc -b (comprobación de tipos) + vite build
npm run lint         # Oxlint
```

No hay test runner en el frontend.

## Arquitectura del backend

**Modelos generados desde la base de datos.** `database/schema.ts` lo genera `node ace migration:run` y no se edita a mano (está excluido del lint). Los modelos de `app/models` extienden esas clases (`User extends compose(UserSchema, withAuthFinder(hash))`) y solo añaden comportamiento. Para cambiar columnas: migración nueva y volver a migrar; los ajustes del generador van en `database/schema_rules.ts`.

Actualmente `schema.ts` contiene un `TaskSchema` sin migración ni modelo correspondientes. Al migrar contra una base de datos limpia el fichero se regenera, así que revisa su diff antes de hacer commit.

**Código generado en `.adonisjs/`** (versionado). Los hooks de `adonisrc.ts` (`indexEntities`, `generateRegistry` de Tuyau) lo producen al arrancar `dev`, `build` o `test`:
- `#generated/controllers`: las rutas referencian los controladores como `controllers.Profile`, no con imports directos.
- `.adonisjs/client/`: registro tipado de rutas, expuesto por los `exports` del `package.json` (`./registry`, `./data`) para que un cliente consuma la API con tipos. El cliente HTTP de los tests también lo usa. El frontend aún no.

**Formato de las respuestas.** `providers/api_provider.ts` añade `serialize` a `HttpContext`, que envuelve lo que recibe en `{ data: ... }`. Los campos que salen por la API los decide el transformer de `app/transformers`. Los retornos de objeto plano (p. ej. logout) no se envuelven.

**Peticiones.** La validación usa VineJS (`app/validators`, `request.validateUsing`). `start/validator.ts` convierte las fechas validadas a `DateTime` de Luxon. La pila de middleware está en `start/kernel.ts`: se fuerza `Accept: application/json`, y `silent_auth` comprueba la autenticación en todas las rutas sin bloquear; para exigirla se usa `middleware.auth()`.

**Autenticación.** El guard por defecto es `api` (access tokens opacos en la tabla `auth_access_tokens`, cabecera `Authorization: Bearer`). También hay un guard `web` de sesión que ninguna ruta usa. CSRF está desactivado en `config/shield.ts`.

**Rutas** bajo `/api/v1`: `auth/signup`, `auth/login`, `account/profile`, `account/logout`.

**Configuración.** Las variables de entorno se validan en `start/env.ts`; una variable nueva se declara ahí y en `.env.example`. `.env.test` fuerza `SESSION_DRIVER=memory`, pero la base de datos de test es el mismo `tmp/db.sqlite3` de desarrollo.

**CORS.** `config/cors.ts` permite cualquier origen en desarrollo y ninguno en producción. No lee `CORS_ORIGIN`, aunque aparece comentada en `.env.example`.

**Imports.** Se usan los alias `#controllers/*`, `#models/*`, `#validators/*`, etc. definidos en `backend/package.json`.

## Frontend

Sigue siendo la plantilla inicial de Vite (`src/App.tsx`) y no llama a la API. `frontend/.env` define `VITE_API_URL`, con `http://localhost:3333` como valor previsto por defecto. El `tsconfig` activa `verbatimModuleSyntax` y `erasableSyntaxOnly`: usa `import type` para los tipos y evita `enum` y parameter properties.

## Convenciones
### Formularios que llaman a la API
- Antes de diseñar un formulario que envía datos al backend, lee el validador del endpoint en
`backend/app/validators/` y aplica en la pantalla todas sus reglas: campos obligatorios,
confirmaciones y longitudes.
### Al terminar una tarea
- Cierra la respuesta con una tabla de tres columnas: archivo, qué cambia y cómo lo has
comprobado.
