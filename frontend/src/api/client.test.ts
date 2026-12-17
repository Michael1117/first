import { afterEach, describe, expect, it, vi } from 'vitest'
import { request } from './client'
import { echo, ping } from './backend'

function mockFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('request', () => {
  it('returns data when code is 0', async () => {
    mockFetch({ code: 0, message: 'success', data: 'pong' })

    await expect(request<string>('/api/v1/ping')).resolves.toBe('pong')
  })

  it('throws message when business code is not 0', async () => {
    mockFetch({ code: 40000, message: '参数校验失败', data: [] })

    await expect(request('/api/v1/echo')).rejects.toThrow('参数校验失败')
  })

  it('throws response message when http status is not 2xx', async () => {
    mockFetch({ code: 40400, message: '接口不存在', data: null }, 404)

    await expect(request('/api/v1/not-exists')).rejects.toThrow('接口不存在')
  })
})

describe('backend api', () => {
  it('ping calls GET /api/v1/ping', async () => {
    const fetchMock = mockFetch({ code: 0, message: 'success', data: 'pong' })

    await expect(ping()).resolves.toBe('pong')
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/ping',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('echo posts message and returns echoed message', async () => {
    const fetchMock = mockFetch({
      code: 0,
      message: 'success',
      data: { message: 'hello' },
    })

    await expect(echo('hello')).resolves.toBe('hello')
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v1/echo',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ message: 'hello' }),
      }),
    )
  })
})
