import type { FormErrors } from '../api.ts'

export default function FieldError({ errors, name }: { errors: FormErrors | undefined; name: string }) {
  const message = errors?.fields[name]
  return message ? <p className="field-error">{message}</p> : null
}
