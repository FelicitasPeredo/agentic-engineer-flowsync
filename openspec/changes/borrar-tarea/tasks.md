# Tasks

## 1. Operación de borrado y sus tests

- [ ] 1.1 Añadir `destroy` a `backend/app/controllers/tasks_controller.ts` (`findOrFail`, `delete()`, `204`) y la ruta `router.delete(':id', ...)` en el grupo `tasks` de `backend/start/routes.ts`; verificar con `node ace list:routes` que aparece `DELETE /api/v1/tasks/:id` con auth
- [ ] 1.2 Crear `backend/tests/functional/tasks/delete.spec.ts`, aislado con `testUtils.db().withGlobalTransaction()`, con la cabecera citando los requisitos de la spec y estos casos: `204` y fuera de la lista (CA-1); invisible para otra cuenta, en lista y detalle (CA-2); tarea ajena (CA-3); las demás tareas y las cuentas intactas; verificar que `node ace test functional --files=delete` pasa
- [ ] 1.3 Añadir al mismo fichero: ausente en la lista sin acotar y en los tres `?status=` (CA-8); hecha sigue consultable y borrada no (CA-9); sin token y con token inválido dan `401` y la tarea sigue (CA-10); segundo borrado e id inexistente dan `404` (CA-11); verificar que `node ace test` pasa entero

## 2. Contrato y documentación

- [ ] 2.1 Anotar `destroy` con `@ApiOperation` y `@ApiResponse` para `204`, `401` y `404` (`ErrorResponse`), diciendo que es irreversible y que vale para cualquier cuenta con sesión; verificar que `/api.json` muestra la operación `delete` en `/api/v1/tasks/{id}` con esos tres códigos
- [ ] 2.2 Actualizar `docs/capabilities/tasks/README.md`: fila del endpoint, número de operaciones anotadas, filas de reglas de borrado, fichero de tests y paso de borrado en el recorrido con `curl`; verificar que ninguna frase sigue hablando de cinco operaciones ni de un solo fichero de tests (los enlaces a requisitos nuevos resuelven al archivar el change)
- [ ] 2.3 Regenerar `backend/.adonisjs/` arrancando los tests y dejar su diff en el mismo commit; verificar con `git status` que el registro incluye la ruta nueva

## 3. Comprobación final

- [ ] 3.1 Verificar que `npm run lint`, `npm run typecheck` y `node ace test` pasan en `backend/`, y que el diff no toca `frontend/` ni `database/migrations/`
