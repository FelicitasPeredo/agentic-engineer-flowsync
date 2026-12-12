import Task from '#models/task'
import User from '#models/user'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

/**
 * Borrado de tareas. Cubre los requisitos «Borrado de una tarea», «Cualquier
 * cuenta borra cualquier tarea», «El borrado es definitivo», «Borrar es
 * distinto de marcar como hecha», «Borrar una tarea que ya no existe» y el
 * scenario de borrado de «Las tareas exigen sesión» de la capability `tasks`
 * (`openspec/specs/tasks/spec.md`, introducidos por el change `borrar-tarea`).
 */
test.group('Tasks | borrado', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  const DIA_DE_REFERENCIA = '2026-08-20'

  /** Una cuenta con sesión y la cabecera con la que firmar sus peticiones. */
  async function cuenta(client: any, email: string) {
    const user = await User.create({ fullName: null, email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })
    const auth = `Bearer ${login.body().data.token}`

    return { user, auth }
  }

  async function crear(client: any, auth: string, title = 'Revisar el informe') {
    const creada = await client.post('/api/v1/tasks').header('Authorization', auth).json({ title })
    creada.assertStatus(201)

    return creada.body().data.id as number
  }

  async function idsDeLaLista(client: any, auth: string, status?: string) {
    const lista = await client
      .get('/api/v1/tasks')
      .qs(status ? { status } : {})
      .header('Authorization', auth)
    lista.assertStatus(200)

    return lista.body().data.map((tarea: any) => tarea.id) as number[]
  }

  function borrar(client: any, auth: string, id: number) {
    return client.delete(`/api/v1/tasks/${id}`).header('Authorization', auth)
  }

  function consultar(client: any, auth: string, id: number) {
    return client
      .get(`/api/v1/tasks/${id}`)
      .qs({ today: DIA_DE_REFERENCIA })
      .header('Authorization', auth)
  }

  /** Todas las filas de una tabla, para comparar el antes y el después. */
  async function volcado(modelo: typeof Task | typeof User) {
    const filas = await modelo.query().orderBy('id')

    return filas.map((fila) => fila.serialize())
  }

  test('borrar responde 204 y la tarea sale de la lista', async ({ client, assert }) => {
    const { auth } = await cuenta(client, 'ada@example.com')
    const id = await crear(client, auth)

    const borrado = await borrar(client, auth, id)

    borrado.assertStatus(204)
    assert.isEmpty(borrado.text())
    assert.notInclude(await idsDeLaLista(client, auth), id)
  })

  test('la tarea desaparece también para otra cuenta, en lista y detalle', async ({
    client,
    assert,
  }) => {
    const ada = await cuenta(client, 'ada@example.com')
    const grace = await cuenta(client, 'grace@example.com')
    const id = await crear(client, ada.auth)
    assert.include(await idsDeLaLista(client, grace.auth), id)

    const borrado = await borrar(client, ada.auth, id)
    borrado.assertStatus(204)

    assert.notInclude(await idsDeLaLista(client, grace.auth), id)
    const suelta = await consultar(client, grace.auth, id)
    suelta.assertStatus(404)
  })

  test('una cuenta borra una tarea ajena', async ({ client, assert }) => {
    const ada = await cuenta(client, 'ada@example.com')
    const grace = await cuenta(client, 'grace@example.com')
    const id = await crear(client, ada.auth)

    const borrado = await borrar(client, grace.auth, id)

    borrado.assertStatus(204)
    assert.isNull(await Task.find(id))
  })

  test('las demás tareas y las cuentas quedan intactas', async ({ client, assert }) => {
    const ada = await cuenta(client, 'ada@example.com')
    const grace = await cuenta(client, 'grace@example.com')
    const borrada = await crear(client, ada.auth)
    await crear(client, ada.auth, 'Otra de Ada')
    await crear(client, grace.auth, 'Una de Grace')

    const antes = await volcado(Task)
    const cuentasAntes = await volcado(User)

    const borrado = await borrar(client, ada.auth, borrada)
    borrado.assertStatus(204)

    assert.deepEqual(
      await volcado(Task),
      antes.filter((tarea) => tarea.id !== borrada)
    )
    assert.deepEqual(await volcado(User), cuentasAntes)
  })

  test('una tarea borrada no aparece en ningún alcance de la lista', async ({ client, assert }) => {
    const { auth } = await cuenta(client, 'ada@example.com')
    const id = await crear(client, auth)

    const borrado = await borrar(client, auth, id)
    borrado.assertStatus(204)

    for (const status of [undefined, 'pending', 'in_progress', 'done']) {
      assert.notInclude(await idsDeLaLista(client, auth, status), id, `alcance: ${status}`)
    }
  })

  test('lo hecho se conserva y, borrado, deja de estar', async ({ client, assert }) => {
    const { auth } = await cuenta(client, 'ada@example.com')
    const id = await crear(client, auth)

    const hecha = await client
      .patch(`/api/v1/tasks/${id}/status`)
      .header('Authorization', auth)
      .json({ status: 'done' })
    hecha.assertStatus(200)

    assert.notInclude(await idsDeLaLista(client, auth), id)
    assert.include(await idsDeLaLista(client, auth, 'done'), id)
    const antes = await consultar(client, auth, id)
    antes.assertStatus(200)

    const borrado = await borrar(client, auth, id)
    borrado.assertStatus(204)

    assert.notInclude(await idsDeLaLista(client, auth, 'done'), id)
    const despues = await consultar(client, auth, id)
    despues.assertStatus(404)
  })

  test('borrar una tarea que ya se borró responde 404 y no cambia nada', async ({
    client,
    assert,
  }) => {
    const ada = await cuenta(client, 'ada@example.com')
    const grace = await cuenta(client, 'grace@example.com')
    const id = await crear(client, ada.auth)
    await crear(client, ada.auth, 'Otra tarea')

    const primero = await borrar(client, grace.auth, id)
    primero.assertStatus(204)
    const antes = await volcado(Task)

    const segundo = await borrar(client, ada.auth, id)

    segundo.assertStatus(404)
    assert.deepEqual(await volcado(Task), antes)
  })

  test('borrar un identificador que nunca existió responde 404 y no cambia nada', async ({
    client,
    assert,
  }) => {
    const { auth } = await cuenta(client, 'ada@example.com')
    const id = await crear(client, auth)
    const antes = await volcado(Task)

    const borrado = await borrar(client, auth, id + 1000)

    borrado.assertStatus(404)
    assert.deepEqual(await volcado(Task), antes)
  })

  test('sin token no se borra nada: 401 y la tarea sigue', async ({ client, assert }) => {
    const { auth } = await cuenta(client, 'ada@example.com')
    const id = await crear(client, auth)

    const borrado = await client.delete(`/api/v1/tasks/${id}`)

    borrado.assertStatus(401)
    assert.isNotNull(await Task.find(id))
  })

  test('con un token inválido no se borra nada: 401 y la tarea sigue', async ({
    client,
    assert,
  }) => {
    const { auth } = await cuenta(client, 'ada@example.com')
    const id = await crear(client, auth)

    const borrado = await borrar(client, 'Bearer token-inventado', id)

    borrado.assertStatus(401)
    assert.isNotNull(await Task.find(id))
  })

  test('un identificador que solo se parece al de la tarea no la borra', async ({
    client,
    assert,
  }) => {
    const { auth } = await cuenta(client, 'ada@example.com')
    const id = await crear(client, auth)

    for (const parecido of [`${id}.0`, `${id}e0`, `%20${id}`]) {
      const borrado = await client.delete(`/api/v1/tasks/${parecido}`).header('Authorization', auth)

      borrado.assertStatus(404)
      assert.isNotNull(await Task.find(id), `borrada con: ${parecido}`)
    }
  })
})
