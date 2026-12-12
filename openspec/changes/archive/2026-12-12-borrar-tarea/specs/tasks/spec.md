# Spec Delta

## ADDED Requirements

### Requirement: Borrado de una tarea

El sistema SHALL borrar una tarea existente al recibir `DELETE /api/v1/tasks/:id`, respondiendo `204` sin cuerpo, y la tarea SHALL dejar de existir para todas las cuentas. El borrado NO SHALL afectar a ninguna otra tarea ni a ninguna cuenta.

#### Scenario: Borrar una tarea existente

- **GIVEN** una cuenta con sesión y una tarea existente
- **WHEN** envía `DELETE /api/v1/tasks/:id` de esa tarea
- **THEN** la respuesta es `204` sin cuerpo y la tarea ya no aparece en la lista

#### Scenario: Desaparece para todo el equipo

- **GIVEN** dos cuentas con sesión y una tarea que ambas ven
- **WHEN** una la borra y la otra pide la lista o esa tarea suelta
- **THEN** la lista no la contiene y la consulta suelta responde `404`

#### Scenario: El resto queda intacto

- **GIVEN** un espacio con varias tareas
- **WHEN** se borra una de ellas
- **THEN** las demás conservan sus datos y las cuentas, incluida la responsable de la borrada, siguen existiendo

### Requirement: Cualquier cuenta borra cualquier tarea

El sistema SHALL permitir a cualquier cuenta con sesión borrar cualquier tarea, sea o no su responsable, sin exigir ningún permiso adicional.

#### Scenario: Borrar una tarea ajena

- **GIVEN** una tarea creada por una cuenta, que es además su responsable
- **WHEN** otra cuenta con sesión envía `DELETE /api/v1/tasks/:id`
- **THEN** la respuesta es `204` y la tarea deja de existir

### Requirement: El borrado es definitivo

El sistema NO SHALL ofrecer ninguna forma de recuperar una tarea borrada: ni papelera, ni restauración, ni un alcance de la lista que la devuelva.

#### Scenario: No aparece en ningún alcance

- **GIVEN** una tarea que se ha borrado
- **WHEN** se pide la lista sin acotar y acotada por cada uno de los tres estados
- **THEN** la tarea no aparece en ninguna de las respuestas

#### Scenario: No hay operación para recuperarla

- **GIVEN** una tarea que se ha borrado
- **WHEN** se recorre la API en busca de una operación que la restaure o la liste como borrada
- **THEN** no existe ninguna

### Requirement: Borrar es distinto de marcar como hecha

El sistema SHALL mantener consultables las tareas en estado `done` y NO SHALL borrar ninguna tarea como consecuencia de un cambio de estado. Destruir una tarea SHALL ser una operación propia, distinta del cambio de estado.

#### Scenario: Lo hecho se conserva

- **GIVEN** una tarea existente
- **WHEN** se cambia su estado a `done`
- **THEN** sale de la lista sin acotar, pero sigue en `GET /api/v1/tasks?status=done` y en su consulta suelta

#### Scenario: Borrar una tarea hecha

- **GIVEN** una tarea en estado `done`
- **WHEN** se borra
- **THEN** deja de estar también en `GET /api/v1/tasks?status=done` y su consulta suelta responde `404`

### Requirement: Borrar una tarea que ya no existe

El sistema SHALL responder `404` a un `DELETE` sobre una tarea que no existe, tanto si nunca existió como si ya se borró, y NO SHALL tratarlo como un fallo del servidor ni modificar nada.

#### Scenario: Otra persona la borró antes

- **GIVEN** una tarea que una cuenta tenía a la vista y que otra ya ha borrado
- **WHEN** la primera envía `DELETE /api/v1/tasks/:id`
- **THEN** la respuesta es `404`, no un error `5xx`

#### Scenario: Identificador que nunca existió

- **GIVEN** un identificador que no corresponde a ninguna tarea
- **WHEN** se envía `DELETE /api/v1/tasks/:id` con él
- **THEN** la respuesta es `404` y ninguna tarea cambia

## MODIFIED Requirements

### Requirement: Las tareas exigen sesión

El sistema SHALL exigir un token de acceso válido para listar, crear, cambiar el estado y borrar tareas, respondiendo `401` cuando falte o no sea válido, sin devolver ninguna tarea ni ejecutar la operación.

#### Scenario: Listar sin haber entrado

- **GIVEN** una petición sin cabecera `Authorization`
- **WHEN** se solicita `GET /api/v1/tasks`
- **THEN** la respuesta es `401` y no se devuelve ninguna tarea

#### Scenario: Escribir sin haber entrado

- **GIVEN** una petición sin token válido
- **WHEN** se intenta crear una tarea o cambiar un estado
- **THEN** la respuesta es `401` y nada cambia en el espacio

#### Scenario: Borrar sin haber entrado

- **GIVEN** una tarea existente y una petición sin token válido
- **WHEN** se envía `DELETE /api/v1/tasks/:id`
- **THEN** la respuesta es `401` y la tarea sigue existiendo

#### Scenario: Ver la lista no pide nada más que la sesión

- **GIVEN** cualquier cuenta registrada con sesión
- **WHEN** solicita la lista
- **THEN** la recibe entera, sin contenido reservado a ningún rol ni permiso especial
