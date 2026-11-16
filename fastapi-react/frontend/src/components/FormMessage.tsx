import type { FormErrors } from '../api.ts'

export default function FormMessage({ errors }: { errors: FormErrors | undefined }) {
  if (!errors) return null
  return <p className="form-error">{errors.fields[''] ?? errors.message}</p>
}
