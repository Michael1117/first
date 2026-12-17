import { request } from './client'

export interface EchoResponse {
  message: string
}

export function ping(): Promise<string> {
  return request<string>('/api/v1/ping', { method: 'GET' })
}

export function echo(message: string): Promise<string> {
  return request<EchoResponse>('/api/v1/echo', {
    method: 'POST',
    body: JSON.stringify({ message }),
  }).then((data) => data.message)
}
