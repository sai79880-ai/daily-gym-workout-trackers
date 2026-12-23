import type { paths } from '../generated/api-types'

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'
type ApiPath = keyof paths

export class ApiError extends Error {
  constructor(public status: number, message: string, public body?: unknown) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function apiRequest<Path extends ApiPath>(
  path: Path,
  init: RequestInit & { method?: Uppercase<HttpMethod> } = {}
): Promise<unknown> {
  const response = await fetch(String(path), {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })
  const body = response.status === 204 ? undefined : await response.json().catch(() => undefined)
  if (!response.ok) throw new ApiError(response.status, `API request failed: ${response.status}`, body)
  return body
}
