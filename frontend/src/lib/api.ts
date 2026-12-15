const BASE_URL = '/api'
const TOKEN_KEY = 'rentalku_token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export type FieldErrors = Record<string, string>

export class ApiError extends Error {
  status: number
  errors: FieldErrors

  constructor(status: number, message: string, errors: FieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

function normalizeErrors(raw: unknown): FieldErrors {
  const result: FieldErrors = {}

  // Bentuk 1: array, contoh [{ path: ["noKtp"], message: "..." }]
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'object' && item !== null) {
        const issue = item as { path?: unknown; message?: unknown }
        const field = Array.isArray(issue.path) ? String(issue.path[0] ?? '') : ''
        if (typeof issue.message === 'string' && field && !(field in result)) {
          result[field] = issue.message
        }
      }
    }
    return result
  }

  // Bentuk 2: objek, contoh { noKtp: ["..."] } atau { noKtp: "..." }
  if (typeof raw === 'object' && raw !== null) {
    for (const [field, value] of Object.entries(raw)) {
      if (typeof value === 'string') {
        result[field] = value
      } else if (Array.isArray(value) && typeof value[0] === 'string') {
        result[field] = value[0]
      }
    }
  }

  return result
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

async function request<T>(method: Method, path: string, body?: unknown, isForm = false): Promise<T> {
  const headers: Record<string, string> = {}
  const token = getToken()

  if (token) headers.Authorization = `Bearer ${token}`
  // FormData mengatur Content-Type (beserta boundary) sendiri, jangan di-set manual.
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body:
        body === undefined
          ? undefined
          : isForm
            ? (body as FormData)
            : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan backend berjalan.')
  }

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    // respons tanpa body JSON
  }

  if (!response.ok) {
    const data = (payload ?? {}) as { message?: unknown; errors?: unknown }
      const message =
      typeof data.message === 'string'
        ? data.message
        : `Terjadi kesalahan pada server (kode ${response.status}).`
    throw new ApiError(response.status, message, normalizeErrors(data.errors))
  }

  return payload as T
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
  // Unggah multipart (mis. gambar kendaraan) tanpa menyetel Content-Type manual.
  postForm: <T>(path: string, formData: FormData) => request<T>('POST', path, formData, true),
}

export function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ''
}