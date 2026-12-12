import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { type AccessToken, DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'

/**
 * Splits a text into visible characters, without breaking emojis apart
 */
const graphemes = (text: string) =>
  Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment)

export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  static accessTokens = DbAccessTokensProvider.forModel(User)
  declare currentAccessToken?: AccessToken

  get initials() {
    const [first, last] = this.fullName ? this.fullName.trim().split(/\s+/) : this.email.split('@')
    if (first && last) {
      return `${graphemes(first)[0]}${graphemes(last)[0]}`.toUpperCase()
    }
    return graphemes(first).slice(0, 2).join('').toUpperCase()
  }
}
