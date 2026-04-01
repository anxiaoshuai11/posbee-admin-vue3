import * as yup from 'yup'
import { toTypedSchema } from '@vee-validate/yup'

export { yup, toTypedSchema }

/**
 * Common password regex: at least one letter + one digit, 6+ chars
 */
export const PASSWORD_REGEX = /^(?=.*[a-zA-Z])(?=.*\d).{6,50}$/

/**
 * Username forbidden characters
 */
export const USERNAME_FORBIDDEN = /[\\/:*"<>|'&]/

/**
 * Build a password yup field with the standard regex rule
 */
export function passwordField(requiredMsg, patternMsg) {
  return yup
    .string()
    .required(requiredMsg)
    .matches(PASSWORD_REGEX, patternMsg)
}

/**
 * Build a username yup field: required + no special chars
 */
export function usernameField(requiredMsg, patternMsg) {
  return yup
    .string()
    .required(requiredMsg)
    .test('no-forbidden-chars', patternMsg, (v) => !v || !USERNAME_FORBIDDEN.test(v))
}
