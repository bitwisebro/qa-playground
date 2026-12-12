export interface ContactValues {
  name: string
  email: string
  gender: string
  subject: string
  message: string
  acceptTerms: boolean
}

export type ContactField = keyof ContactValues
export type ContactErrors = Partial<Record<ContactField, string>>

export const LIMITS = {
  nameMin: 2,
  nameMax: 40,
  emailMax: 120,
  messageMin: 10,
  messageMax: 400,
} as const

export const SUBJECTS = [
  { value: 'general', label: 'General inquiry' },
  { value: 'bug', label: 'Report a bug' },
  { value: 'feature', label: 'Feature request' },
] as const

/** Deliberately simple. Documented in the assertion contract, not meant to be complete. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const EMPTY_VALUES: ContactValues = {
  name: '',
  email: '',
  gender: '',
  subject: 'general',
  message: '',
  acceptTerms: false,
}

/**
 * Error strings are part of the public contract: the assertion contract table and
 * the reference tests both depend on them. Change them deliberately.
 */
export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {}

  const name = values.name.trim()
  if (name.length === 0) {
    errors.name = 'Enter your name.'
  } else if (name.length < LIMITS.nameMin) {
    errors.name = `Name must be at least ${LIMITS.nameMin} characters.`
  } else if (name.length > LIMITS.nameMax) {
    errors.name = `Name must be ${LIMITS.nameMax} characters or fewer.`
  }

  const email = values.email.trim()
  if (email.length === 0) {
    errors.email = 'Enter an email address.'
  } else if (email.length > LIMITS.emailMax) {
    errors.email = `Email must be ${LIMITS.emailMax} characters or fewer.`
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address, such as name@example.com.'
  }

  const message = values.message.trim()
  if (message.length === 0) {
    errors.message = 'Enter a message.'
  } else if (message.length < LIMITS.messageMin) {
    errors.message = `Message must be at least ${LIMITS.messageMin} characters.`
  } else if (message.length > LIMITS.messageMax) {
    errors.message = `Message must be ${LIMITS.messageMax} characters or fewer.`
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = 'Accept the terms to submit the form.'
  }

  return errors
}

const VALIDATED_FIELDS: ContactField[] = ['name', 'email', 'message', 'acceptTerms']

/** Used to move focus to the first invalid control, in visual order. */
export function firstErrorField(errors: ContactErrors): ContactField | undefined {
  return VALIDATED_FIELDS.find((field) => errors[field] !== undefined)
}

export function subjectLabel(value: string): string {
  const match = SUBJECTS.find((entry) => entry.value === value)
  return match ? match.label : value
}
