import vine from '@vinejs/vine'

/**
 * Shared rules for email and password.
 */
const email = () => vine.string().email().maxLength(254)
const password = () => vine.string().minLength(8).maxLength(32)

/**
 * Like maxLength, but counting code points instead of UTF-16 units,
 * so that an emoji such as 😀 counts as one character.
 */
const maxCharacters = vine.createRule((value, max: number, field) => {
  if (typeof value === 'string' && [...value].length > max) {
    field.report(
      'The {{ field }} field must not be greater than {{ max }} characters',
      'maxLength',
      field,
      { max }
    )
  }
})

/**
 * Matches any character that is not a space, a control or an invisible one.
 */
const VISIBLE_CHARACTER = /[^\p{C}\p{Z}\p{Default_Ignorable_Code_Point}]/u

/**
 * Validator to use when performing self-signup
 */
export const signupValidator = vine.create({
  fullName: vine.string().nullable(),
  email: email().unique({ table: 'users', column: 'email' }),
  password: password(),
  passwordConfirmation: password().sameAs('password'),
})

/**
 * Validator to use when updating the profile of the authenticated user
 */
export const updateProfileValidator = vine.create({
  fullName: vine.string().regex(VISIBLE_CHARACTER).use(maxCharacters(255)).nullable(),
})

/**
 * Validator to use before validating user credentials
 * during login
 */
export const loginValidator = vine.create({
  email: email(),
  password: vine.string(),
})
