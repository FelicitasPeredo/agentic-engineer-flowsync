# Proposal

## Why

La lista compartida acumula tareas que ya no tienen sentido y hoy no hay forma de quitarlas: marcarlas como «Hecho» las aparta, pero las conserva y afirma algo que no es cierto. La historia refinada [E2-10](../../../../docs/backlog/E2-gestion-tareas/us-borrar-tarea-refinada.md) (RF-12 del PRD) pide poder borrarlas. Este change entrega la parte de la API.

## What Changes

- Nueva operación `DELETE /api/v1/tasks/:id`, con sesión obligatoria, que destruye la tarea y responde `204` sin cuerpo.
- Cualquier cuenta con sesión borra cualquier tarea, sea o no su responsable.
- Borrar una tarea que no existe, o que ya se borró, responde `404`.
- El borrado es físico: sin papelera, sin `deleted_at` y sin migraciones.
- Tests functional de la operación, decoradores OpenAPI y README de la capability.

Cubre en la API los criterios CA-1, CA-2, CA-3, CA-8, CA-9, CA-10 y CA-11.

**Fuera de este change:** toda la interfaz (botón, confirmación y mensaje de «ya no existe»), que irá en otro change. Por eso CA-4 a CA-7 no se cubren aquí, y la parte visible de CA-1 y CA-11 queda para ese change. Mientras tanto, la API borra en cuanto recibe la petición: la confirmación explícita no la impone el servidor.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tasks`: se añade el borrado de tareas, y el requisito «Las tareas exigen sesión» pasa a incluirlo.

## Impact

- **API:** una ruta nueva en `backend/start/routes.ts` y una acción nueva en `TasksController`. No cambia ninguna respuesta existente.
- **Datos:** sin cambios de esquema. Las filas borradas no se recuperan.
- **Tests:** un fichero nuevo en `backend/tests/functional/tasks/`.
- **Documentación y generados:** `docs/capabilities/tasks/README.md` y el diff de `backend/.adonisjs/`.
- **Frontend:** sin cambios.
