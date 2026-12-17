import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { echo, ping } from './api/backend'

vi.mock('./api/backend', () => ({
  ping: vi.fn(),
  echo: vi.fn(),
}))

describe('App', () => {
  beforeEach(() => {
    vi.mocked(ping).mockReset()
    vi.mocked(echo).mockReset()
  })

  it('loads and shows the ping result', async () => {
    vi.mocked(ping).mockResolvedValue('pong')

    render(<App />)

    expect(await screen.findByText('pong')).toBeInTheDocument()
  })

  it('shows an error when ping fails', async () => {
    vi.mocked(ping).mockRejectedValue(new Error('服务不可用'))

    render(<App />)

    expect(await screen.findByText('服务不可用')).toBeInTheDocument()
  })

  it('submits the message to echo and shows the result', async () => {
    const user = userEvent.setup()
    vi.mocked(ping).mockResolvedValue('pong')
    vi.mocked(echo).mockResolvedValue('hello')

    render(<App />)

    const input = await screen.findByLabelText('消息内容')
    await user.type(input, 'hello')
    await user.click(screen.getByRole('button', { name: '发送' }))

    expect(echo).toHaveBeenCalledWith('hello')
    expect(await screen.findByText('hello')).toBeInTheDocument()
  })

  it('shows an error when echo fails', async () => {
    const user = userEvent.setup()
    vi.mocked(ping).mockResolvedValue('pong')
    vi.mocked(echo).mockRejectedValue(new Error('参数校验失败'))

    render(<App />)

    const input = await screen.findByLabelText('消息内容')
    await user.type(input, 'hello')
    await user.click(screen.getByRole('button', { name: '发送' }))

    expect(await screen.findByText('参数校验失败')).toBeInTheDocument()
  })
})
