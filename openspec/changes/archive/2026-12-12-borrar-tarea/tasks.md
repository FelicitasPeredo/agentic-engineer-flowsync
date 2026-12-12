# Tasks

## 1. Operación de borrado, con sus tests

- [x] 1.1 Añadir `destroy` a `backend/app/controllers/tasks_controller.ts` (`findOrFail`, `delete()`, `204`), la ruta `router.delete(':id', ...)` en el grupo `tasks` de `backend/start/routes.ts` y el diff regenerado de `backend/.adonisjs/`; crear `backend/tests/functional/tasks/delete.spec.ts`, aislado con `testUtils.db().withGlobalTransaction()`, con la cabecera citando los requisitos de la spec y estos casos: `204` y fuera de la lista (CA-1); invisible para otra cuenta, en lista y detalle (CA-2); tarea ajena (CA-3); las demás tareas y las cuentas intactas; ausente en la lista sin acotar y en los tres `?status=` (CA-8); hecha sigue consultable y borrada no (CA-9). Verificar que `node ace test functional --files=delete` pasa y que `node ace list:routes` muestra `DELETE /api/v1/tasks/:id` con auth, y mostrar las dos salidas
- [x] 1.2 Cubrir en `delete.spec.ts` el borrado de una tarea que ya no existe (CA-11): el segundo `DELETE` y un id que nunca existió responden `404`, no `5xx`, y ninguna tarea cambia; verificar que `node ace test functional --files=delete` pasa, y mostrar su salida
- [x] 1.3 Cubrir en `delete.spec.ts` el borrado sin sesión (CA-10): sin token y con token inválido responde `401` y la tarea sigue existiendo; verificar que `node ace test functional --files=delete` pasa, y mostrar su salida

## 2. Contrato y documentación

- [x] 2.1 Anotar `destroy` con `@ApiOperation` y `@ApiResponse` para `204`, `401` y `404` (`ErrorResponse`), diciendo que es irreversible y que vale para cualquier cuenta con sesión; verificar que `/api.json` muestra la operación `delete` en `/api/v1/tasks/{id}` con esos tres códigos y que `npm run lint`, `npm run typecheck` y `node ace test` pasan en `backend/`, y mostrar el fragmento del documento y las salidas
- [x] 2.2 Actualizar `docs/capabilities/tasks/README.md`: fila del endpoint, número de operaciones anotadas, filas de reglas de borrado, fichero de tests y paso de borrado en el recorrido con `curl`; verificar buscando en el README que ninguna frase sigue hablando de cinco operaciones ni de un solo fichero de tests, y mostrar el resultado de la búsqueda (los enlaces a requisitos nuevos resuelven al archivar el change)
