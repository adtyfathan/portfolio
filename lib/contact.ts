export interface ContactFields {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactFieldErrors = Partial<Record<keyof ContactFields, string>>

export interface ContactFormState {
  status: "idle" | "success" | "error"
  message?: string
  fieldErrors?: ContactFieldErrors
  values?: ContactFields
  submittedAt?: number
}

export const initialContactState: ContactFormState = {
  status: "idle",
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateContactFields(raw: ContactFields): {
  fields: ContactFields
  errors: ContactFieldErrors
  isValid: boolean
} {
  const fields: ContactFields = {
    name: raw.name.trim(),
    email: raw.email.trim(),
    subject: raw.subject.trim(),
    message: raw.message.trim(),
  }

  const errors: ContactFieldErrors = {}

  if (fields.name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters)."
  } else if (fields.name.length > 100) {
    errors.name = "Name must be 100 characters or fewer."
  }

  if (!fields.email) {
    errors.email = "Please enter your email address."
  } else if (fields.email.length > 254 || !EMAIL_PATTERN.test(fields.email)) {
    errors.email = "Please enter a valid email address."
  }

  if (fields.subject.length < 3) {
    errors.subject = "Please enter a subject (at least 3 characters)."
  } else if (fields.subject.length > 150) {
    errors.subject = "Subject must be 150 characters or fewer."
  }

  if (fields.message.length < 10) {
    errors.message = "Please write a message of at least 10 characters."
  } else if (fields.message.length > 2000) {
    errors.message = "Message must be 2,000 characters or fewer."
  }

  return {
    fields,
    errors,
    isValid: Object.keys(errors).length === 0,
  }
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char] ?? char)
}
