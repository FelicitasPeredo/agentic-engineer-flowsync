# 3. Las tareas se borran de forma física

## Estado

**Propuesto** — 2026-12-12.

## Contexto y problema

El [PRD](../prd/flowsync-mvp.md) pide poder borrar cualquier tarea, propia o ajena (RF-12), con
confirmación explícita porque «no hay histórico ni papelera y la pérdida es irreversible». También
deja fuera del producto el histórico y la auditoría (§4.2), y declara roles planos: todos ven y editan
todo (§4.3).

Antes del borrado, marcar una tarea como «Hecho» era la única forma de apartarla, pero la conserva y
afirma algo que no es cierto de una tarea que simplemente ya no tiene sentido.

La pregunta es qué pasa con los datos al borrar: **¿se elimina la fila de `tasks` o se conserva marcada
como borrada?**

La decisión ya está implementada. Se tomó en el change
[`borrar-tarea`](../../openspec/changes/archive/2026-12-12-borrar-tarea/design.md), y este ADR la
recoge.

## Opciones consideradas

### Opción 1: borrado físico

`DELETE /api/v1/tasks/:id` elimina la fila.

- A favor: no necesita migración ni cambia las consultas que ya existen.
- En contra: un borrado hecho por error no se puede deshacer desde el producto.

### Opción 2: borrado lógico

Una columna `deleted_at` marca la tarea como borrada y la fila se conserva.

- A favor: deja margen para recuperar un borrado hecho por error.
- En contra: exige una migración y filtrar las borradas en cada consulta, presente y futura (lista,
  detalle, cambio de estado, fecha). Olvidar un filtro resucita una tarea.
- En contra: el producto no tiene papelera ni histórico, así que nadie leería esas filas.

## Decisión

**Opción 1: las tareas se borran de forma física.**

El motivo es que el borrado lógico tiene un coste permanente en cada consulta para conservar unos datos
que el producto no ofrece leer ni recuperar.

Así está en el código:

- [`TasksController.destroy`](../../backend/app/controllers/tasks_controller.ts) busca la tarea con
  `findOrFail`, llama a `delete()` y responde `204` sin cuerpo. No comprueba quién es el responsable.
- El modelo [`Task`](../../backend/app/models/task.ts) no tiene ninguna noción de borrado y las
  migraciones de `tasks` no añaden `deleted_at`.
- La ruta, en [`start/routes.ts`](../../backend/start/routes.ts), exige sesión y un `id` formado por
  dígitos.
- El comportamiento exigible está en la
  [spec de `tasks`](../../openspec/specs/tasks/spec.md#requirement-el-borrado-es-definitivo): ni
  papelera, ni restauración, ni un alcance de la lista que devuelva lo borrado.

## Consecuencias

### Positivas

- Ninguna consulta tiene que acordarse de excluir las borradas, ni las actuales ni las que vengan. Una
  tarea borrada no puede reaparecer por un filtro olvidado.
- No hubo que migrar el esquema.
- Pedir, cambiar o volver a borrar una tarea ya borrada da un `404` corriente por el mismo camino que
  cualquier tarea inexistente.
- El producto hace lo que dice: no hay una copia oculta de lo que se presenta como borrado dentro de
  `tasks`.

### Negativas

- **Lo borrado no se recupera desde la aplicación.** Con roles planos, cualquiera puede destruir el
  trabajo de cualquiera (PA-2 del PRD). Revertir el código tampoco devuelve las filas.
- El repositorio no define copias de seguridad de la base de datos, así que no hay otra vía de
  recuperación prevista. Que no exista ninguna fuera del repositorio es un (supuesto).
- No queda constancia de qué se borró, quién lo hizo ni cuándo.
- **Hoy no hay confirmación en ninguna parte.** El servidor borra en cuanto recibe la petición, y la
  confirmación que pide RF-12 queda para el change de la interfaz, que todavía no existe. La interfaz
  tampoco ofrece borrar, así que el riesgo actual es el de quien llama a la API directamente.
- La elección es difícil de revertir hacia atrás: pasar más adelante a borrado lógico protege solo lo
  que se borre desde entonces.

Aparte, el `design.md` acepta dos carreras que vienen de buscar la tarea y borrarla en dos pasos, no
del borrado físico en sí: dos `DELETE` simultáneos pueden responder `204` los dos, y un cambio de estado
o de fecha que se cruce con un borrado puede responder `200` sobre una tarea ya borrada, sin recrearla.

## Cuándo habría que reemplazar este ADR

Habría que escribir un ADR nuevo que reemplace a este si ocurre alguna de estas cosas:

- El producto pasa a necesitar recuperar lo borrado: papelera, restaurar o deshacer.
- El producto incorpora histórico o auditoría, hoy excluidos en el §4.2 del PRD, y hay que saber qué se
  borró o quién lo hizo.
- FlowSync pasa de caso de estudio a uso real. PA-2 ya dice que entonces habría que revisarlo.
- Aparecen datos que dependan de una tarea y deban sobrevivir a su borrado (supuesto): hoy ninguna
  tabla referencia a `tasks`.

Limitar quién puede borrar no obliga por sí solo a reemplazarlo: cambia quién ejecuta el borrado, no
qué pasa con la fila (supuesto).

## Referencias

- [`design.md` del change `borrar-tarea`](../../openspec/changes/archive/2026-12-12-borrar-tarea/design.md),
  decisión 1.
- [Historia refinada E2-10](../backlog/E2-gestion-tareas/us-borrar-tarea-refinada.md).
- [PRD](../prd/flowsync-mvp.md): RF-12, §4.2, §4.3 y PA-2.
