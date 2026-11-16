export class ApiError extends Error {
  readonly status: number
  readonly fields: Record<string, string>

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

type ErrorBody = {
  detail?: unknown
  errors?: Record<string, string>
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const { method = 'GET', body } = options
  const response = await fetch(`/api${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    const error: ErrorBody = await response.json().catch(() => ({}))
    const message = typeof error.detail === 'string' ? error.detail : response.statusText
    throw new ApiError(response.status, message, error.errors)
  }
  return response.json()
}

export type FormErrors = {
  message: string
  fields: Record<string, string>
}

const FORM_ERROR_STATUSES = [400, 402, 409, 422]

export function formErrors(error: unknown): FormErrors {
  if (error instanceof ApiError && FORM_ERROR_STATUSES.includes(error.status)) {
    return { message: error.message, fields: error.fields }
  }
  throw error
}
