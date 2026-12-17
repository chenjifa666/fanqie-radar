type ParamValue = string | number | boolean | null | undefined
type Params = Record<string, ParamValue>

async function request<T>(
  path: string,
  init: RequestInit = {},
  params?: Params,
): Promise<T> {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }

  const query = search.toString()
  const response = await fetch(`${path}${query ? `?${query}` : ''}`, {
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
    ...init,
  })

  if (!response.ok) {
    let message = `请求失败（${response.status}）`
    try {
      const body = (await response.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      // Keep the HTTP status message when the body is not JSON.
    }
    throw new Error(message)
  }

  return (await response.json()) as T
}

export function apiGet<T>(path: string, params?: Params) {
  return request<T>(path, { method: 'GET' }, params)
}

export function apiPost<T>(path: string, body?: unknown) {
  return request<T>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}
