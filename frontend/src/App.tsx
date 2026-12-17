import { useEffect, useState, type SubmitEvent } from 'react'
import { echo, ping } from './api/backend'
import './App.css'

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : '请求失败'
}

function App() {
  const [pingResult, setPingResult] = useState('加载中...')
  const [message, setMessage] = useState('')
  const [echoResult, setEchoResult] = useState('')
  const [echoError, setEchoError] = useState('')

  useEffect(() => {
    let cancelled = false
    ping()
      .then((data) => {
        if (!cancelled) {
          setPingResult(data)
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setPingResult(toErrorMessage(error))
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setEchoResult('')
    setEchoError('')
    try {
      setEchoResult(await echo(message))
    } catch (error) {
      setEchoError(toErrorMessage(error))
    }
  }

  return (
    <main className="app">
      <h1>前端联调示例</h1>

      <section>
        <h2>Ping</h2>
        <p data-testid="ping-result">{pingResult}</p>
      </section>

      <section>
        <h2>Echo</h2>
        <form onSubmit={handleSubmit}>
          <label htmlFor="echo-message">消息内容</label>
          <input
            id="echo-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <button type="submit">发送</button>
        </form>
        {echoResult && <p data-testid="echo-result">{echoResult}</p>}
        {echoError && (
          <p role="alert" data-testid="echo-error">
            {echoError}
          </p>
        )}
      </section>
    </main>
  )
}

export default App
