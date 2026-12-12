import { useRef, useState } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { useTimeout } from '../../core/useTimeout'

type Mode = 'normal' | 'error' | 'offline' | 'timeout'
type Status = 'idle' | 'loading' | 'loaded' | 'error' | 'offline' | 'timeout'

interface NetworkUser {
  id: number
  name: string
  email: string
  role: string
}

const CONTRACT: ContractRow[] = [
  {
    subject: 'Normal load',
    rule: 'Shows loading, then five users from /api/users.json',
    expected: 'network-state moves loading → loaded',
  },
  {
    subject: 'Server error',
    rule: 'The error path offers Retry and names the failure',
    expected: 'The server returned an error. Retry the request.',
  },
  {
    subject: 'Offline',
    rule: 'A failed or aborted request reports the offline path',
    expected: 'You appear to be offline. Check the connection and retry.',
  },
  {
    subject: 'Timeout',
    rule: 'The timeout path is distinct from a generic failure',
    expected: 'The request timed out after 1.5 seconds.',
  },
  {
    subject: 'Interception',
    rule: 'The UI renders whatever the intercepted response contains',
    expected: 'A two user stub renders a count of two',
  },
  {
    subject: 'Retry',
    rule: 'Retry re-runs the request and increments the attempt count',
    expected: 'network-attempts reads 2 after one retry',
  },
]

export function NetworkLab() {
  const later = useTimeout()
  const [mode, setMode] = useState<Mode>('normal')
  const [status, setStatus] = useState<Status>('idle')
  const [users, setUsers] = useState<NetworkUser[]>([])
  const [message, setMessage] = useState('')
  const [attempts, setAttempts] = useState(0)
  const controllerRef = useRef<AbortController | null>(null)

  function load() {
    setStatus('loading')
    setUsers([])
    setMessage('')
    setAttempts((current) => current + 1)
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    later(async () => {
      if (mode === 'error') {
        setStatus('error')
        setMessage('The server returned an error. Retry the request.')
        return
      }

      if (mode === 'offline') {
        setStatus('offline')
        setMessage('You appear to be offline. Check the connection and retry.')
        return
      }

      if (mode === 'timeout') {
        // The initial 500 ms delay has already elapsed; the remaining second makes
        // the declared 1.5 second timeout real rather than a label.
        later(() => {
          setStatus('timeout')
          setMessage('The request timed out after 1.5 seconds.')
        }, 1000)
        return
      }

      const timeout = window.setTimeout(() => controller.abort(), 1500)

      try {
        const url = new URL(
          `${import.meta.env.BASE_URL}api/users.json`,
          window.location.origin,
        ).toString()
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        })
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const payload: unknown = await response.json()
        const parsed =
          Array.isArray(payload)
            ? payload
            : typeof payload === 'object' &&
                payload !== null &&
                Array.isArray((payload as { users?: unknown }).users)
              ? (payload as { users: unknown[] }).users
              : []

        const clean = parsed.filter((entry): entry is NetworkUser => {
          if (typeof entry !== 'object' || entry === null) return false
          const record = entry as Record<string, unknown>
          return (
            typeof record.id === 'number' &&
            typeof record.name === 'string' &&
            typeof record.email === 'string'
          )
        })

        setUsers(
          clean.map((entry) => ({
            id: entry.id,
            name: entry.name,
            email: entry.email,
            role: typeof entry.role === 'string' ? entry.role : 'member',
          })),
        )
        setStatus('loaded')
      } catch {
        if (controller.signal.aborted) {
          setStatus('timeout')
          setMessage('The request timed out after 1.5 seconds.')
        } else {
          setStatus('offline')
          setMessage('You appear to be offline. Check the connection and retry.')
        }
      } finally {
        window.clearTimeout(timeout)
      }
    }, 500)
  }

  const canRetry = status === 'error' || status === 'offline' || status === 'timeout'

  return (
    <ModulePage
      slug="network"
      title="Network and Errors"
      summary="Declared delays with slow, failing, offline and timeout paths, plus a retry that runs a real fetch of a fixture. The response is plain JSON, so route interception in a test changes what the page renders."
      contract={CONTRACT}
    >
      <div className="demo-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Request simulation</h2>
            <span className="tag">500 ms delay</span>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="network-mode">
              Response mode
            </label>
            <select
              id="network-mode"
              value={mode}
              onChange={(event) => setMode(event.target.value as Mode)}
              data-testid="network-mode"
            >
              <option value="normal">Normal response</option>
              <option value="error">Server error (500)</option>
              <option value="offline">Offline</option>
              <option value="timeout">Timeout after 1.5 s</option>
            </select>
            <p className="field-hint">
              Normal mode performs a real fetch. Intercept it with page.route to change the
              payload.
            </p>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-primary" onClick={load} data-testid="network-load">
              Load users
            </button>
            {canRetry && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={load}
                data-testid="network-retry"
              >
                Retry
              </button>
            )}
            <span className="mono small" data-testid="network-attempts">
              {attempts} {attempts === 1 ? 'attempt' : 'attempts'}
            </span>
          </div>

          <p className="mono small" data-testid="network-state">
            {status}
          </p>

          {status === 'loading' && (
            <p className="loading-line" role="status" data-testid="network-loading">
              Loading users...
            </p>
          )}

          {message !== '' && (
            <p className="notice notice-error" role="alert" data-testid="network-message">
              {message}
            </p>
          )}

          {status === 'loaded' && (
            <div data-testid="network-result">
              <p className="small" data-testid="network-count">
                {users.length} users
              </p>
              <ul className="plain-list" data-testid="network-users">
                {users.map((user) => (
                  <li key={user.id} className="network-user">
                    <strong>{user.name}</strong>{' '}
                    <span className="mono small">{user.email}</span>{' '}
                    <span className="tag">{user.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Interception recipes</h2>
          </div>
          <p className="small muted">
            The same page supports all three approaches. Prefer interception when you are
            testing how the UI handles a response.
          </p>
          <pre tabIndex={0} className="code-block tall">
            <code>{`// Abort: exercises the offline path
await page.route('**/api/users.json', (route) => route.abort())

// Fulfil with a custom body
await page.route('**/api/users.json', (route) =>
  route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ users: [{ id: 1, name: 'Only User' }] }),
  }),
)

// Delay: exercises the loading state
await page.route('**/api/users.json', async (route) => {
  await new Promise((resolve) => setTimeout(resolve, 1000))
  await route.continue()
})`}</code>
          </pre>
        </div>
      </div>
    </ModulePage>
  )
}
