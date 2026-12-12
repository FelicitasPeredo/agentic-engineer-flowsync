# E2-10 — Borrar una tarea (refinada)

**Identificador:** pendiente de asignar (etiqueta provisional `E2-10`)
**Épica:** E2 · Gestión de tareas
**Traza:** RF-12 del [PRD](../../prd/flowsync-mvp.md)
**Origen:** [historia original](./us-borrar-tarea.md)

## Historia

> Como miembro del equipo, quiero borrar una tarea que ya no tiene sentido, para que la lista no se llene de ruido que nadie va a hacer.

Es la única acción irreversible del producto: no hay papelera, no hay histórico y los roles son planos, así que cualquiera puede borrar el trabajo de cualquiera y nadie puede deshacerlo.

---

## Criterios de aceptación

### Camino feliz

**CA-1 — Borrar una tarea**

**Given** estoy sobre una tarea existente
**When** la borro y confirmo
**Then** desaparece de la lista.

**CA-2 — Desaparece para todo el equipo**

**Given** he borrado una tarea
**When** otra persona mira la lista
**Then** esa tarea tampoco está para ella.

**CA-3 — Se puede borrar una tarea ajena**

**Given** la tarea la creó y la lleva otra persona
**When** la borro y confirmo
**Then** se borra, sin permiso especial.

### El guardarraíl de lo irreversible

**CA-4 — Siempre pide confirmación explícita**

**Given** pido borrar una tarea
**When** se me responde
**Then** se me pide confirmar de forma explícita antes de borrar nada.

**CA-5 — La confirmación dice que no hay vuelta atrás**

**Given** se me está pidiendo confirmar un borrado
**When** leo lo que se me pregunta
**Then** entiendo que la tarea no se puede recuperar después.

**CA-6 — Echarse atrás no borra nada**

**Given** se me está pidiendo confirmar un borrado
**When** cancelo
**Then** la tarea sigue exactamente igual que antes.

**CA-7 — Borrar no es una acción de dos clics**

**Given** una tarea existente
**When** quiero borrarla
**Then** lo hago desde la pantalla de la tarea, no desde la fila de la lista
**And** siempre con confirmación.

### Límites y criterios negativos

**CA-8 — No hay papelera**

**Given** he borrado una tarea
**When** busco por el producto la manera de recuperarla
**Then** no existe ninguna.

**CA-9 — Borrar no es «marcar como hecha»**

**Given** quiero quitar de la vista una tarea terminada
**When** uso el estado «Hecho»
**Then** sale de la vista por defecto pero sigue siendo consultable
**And** eso es un camino distinto del borrado, que sí la destruye.

**CA-10 — Borrar exige haber entrado**

**Given** no he iniciado sesión
**When** intento borrar una tarea
**Then** no se borra nada.

**CA-11 — Borrar dos veces no es un error nuevo**

**Given** otra persona ha borrado ya una tarea que yo tenía a la vista
**When** intento borrarla
**Then** se me dice que ya no existe
**And** no se me presenta como un fallo del sistema.

---

## Decisiones

- **CA-7 y CA-11 quedan aceptados.** En la historia original estaban como propuestos.
- **CA-7 se comprueba por el lugar y la confirmación:** se borra desde la pantalla de la tarea, no desde la fila de la lista, y siempre con confirmación.
- **El borrado es físico, sin columna `deleted_at`.** El producto ya dice que no hay papelera; la decisión técnica se toma antes de proponer el change.

## Fuera de alcance

- **PA-8:** qué ve alguien cuya tarea abierta borra otra persona.
- **La lista viva (RF-18):** la lista que otra persona ya tiene abierta no se actualiza sola.
- **El borrado en lote.**
- **Saber quién borró.**
- **Limitar quién puede borrar.**
- **Cambiar la cascada desde `users`.**
