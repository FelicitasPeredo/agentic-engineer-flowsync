# Design

## Context

Ver `proposal.md` — Why. La tabla `tasks` no tiene ninguna noción de borrado y ninguna otra tabla la referencia. Las rutas de tareas cuelgan de un grupo con `middleware.auth()`, los controladores resuelven la tarea con `Task.findOrFail` y documentan cada respuesta con decoradores de `@foadonis/openapi`.

## Goals / Non-Goals

**Goals:**

- Destruir una tarea con una sola operación, siguiendo el patrón de los controladores de tareas.
- Que borrar algo ya borrado sea un `404` corriente, distinguible de un fallo del sistema.

**Non-Goals:**

Tomados de «Fuera de alcance» de la historia:

- **PA-8:** qué ve alguien cuya tarea abierta borra otra persona.
- **La lista viva (RF-18):** la lista que otra persona ya tiene abierta no se actualiza sola.
- **El borrado en lote.**
- **Saber quién borró.**
- **Limitar quién puede borrar.**
- **Cambiar la cascada desde `users`.**

Y además:

- **La interfaz:** el botón, la confirmación y el mensaje de «ya no existe» van en otro change.

## Decisions

### 1. Borrado físico

La fila se elimina de `tasks`. No hay migración.

**Alternativa descartada:** borrado lógico con una columna `deleted_at`.

**Motivo:** el producto dice que no hay papelera ni histórico, así que nadie leería esas filas. El borrado lógico exigiría una migración y filtrar las borradas en cada consulta presente y futura (lista, detalle, cambio de estado, fecha), donde olvidar un filtro resucita una tarea. A cambio, no queda margen para recuperar un borrado hecho por error; la protección es la confirmación, que llega con el change de la interfaz.

### 2. `destroy` en `TasksController`

`router.delete(':id', [controllers.Tasks, 'destroy'])` dentro del grupo `tasks`. Borrar actúa sobre el recurso entero, igual que `show` y `store`.

**Alternativa descartada:** un controlador propio, como los de estado y fecha. Esos existen para acotar qué campo se puede modificar, y aquí no hay campos.

### 3. `204` sin cuerpo

No queda nada que devolver, así que la respuesta no pasa por `serialize()` ni necesita transformer. Tampoco hay validador: no hay cuerpo ni query, y no se pide `today`.

**Alternativa descartada:** `200` con la tarea borrada dentro de `{ data }`. Invita a tratar como existente algo que ya no lo está.

### 4. `findOrFail` y después `delete()`

El `404` sale del mismo camino que en el resto de operaciones sobre `:id`. No se comprueba quién es el responsable.

**Alternativa descartada:** un `DELETE` con `where` y mirar las filas afectadas. Es atómico, pero se sale del patrón para cubrir un caso que solo se da con dos peticiones simultáneas.

## Risks / Trade-offs

- [Borrado irreversible y sin confirmación en el servidor] → Es lo que pide el producto; la confirmación es del change de la interfaz, y hasta entonces no hay botón que borre.
- [Dos `DELETE` simultáneos pueden responder `204` los dos] → Se acepta: el resultado es el mismo, la tarea no existe. CA-11 describe el caso secuencial, que sí da `404`.
- [Un cambio de estado o de fecha que se cruce con un borrado puede responder `200` sobre una tarea ya borrada] → Se acepta: no la recrea, porque actualizar no inserta.

## Migration Plan

Sin migraciones ni pasos de despliegue. Revertir el commit quita la operación, pero no recupera lo borrado.
