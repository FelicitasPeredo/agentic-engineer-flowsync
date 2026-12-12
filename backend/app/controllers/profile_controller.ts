import UserTransformer from '#transformers/user_transformer'
import { updateProfileValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProfileController {
  async show({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(auth.getUserOrFail()))
  }

  async update({ auth, request, serialize }: HttpContext) {
    const user = auth.getUserOrFail()
    // Solo el cuerpo: por defecto también se valida la query string, y lo pisa
    const payload = await request.validateUsing(updateProfileValidator, { data: request.body() })

    await user.merge(payload).save()

    return serialize(UserTransformer.transform(user))
  }
}
