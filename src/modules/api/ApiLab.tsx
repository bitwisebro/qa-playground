import { useState } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { useTimeout } from '../../core/useTimeout'

type Endpoint = 'users' | 'products'
type Simulation = 'ok' | '404' | '500'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Fixtures',
    rule: 'Static JSON under /api, readable with any HTTP client',
    expected: 'GET /api/users.json returns five users and a count',
  },
  {
    subject: 'Explorer',
    rule: 'Every request reports a status, a simulated latency and a JSON body',
    expected: 'Simulated latency is 400 ms; status is 200 for ok',
  },
  {
    subject: 'Simulated 404',
    rule: 'Client side simulation, labelled as such, never a real request',
    expected: 'status 404, body {"error":"Not found","resource":"users"}',
  },
  {
    subject: 'Simulated 500',
    rule: 'The same explorer path with a server error body',
    expected: 'status 500, body {"error":"Internal server error"}',
  },
  {
    subject: 'Schema',
    rule: 'The documented keys are the keys the payload returns',
    expected: 'id, name, email, role',
  },
  {
    subject: 'Writes',
    rule: 'A static host cannot accept writes; the local mock server can',
    expected: 'npm run mock:api serves POST /users on port 4010',
  },
]

export function ApiLab() {
  const later = useTimeout()
  const [endpoint, setEndpoint] = useState<Endpoint>('users')
  const [simulation, setSimulation] = useState<Simulation>('ok')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<number | null>(null)
  const [latency, setLatency] = useState<number | null>(null)
  const [body, setBody] = useState('')
  const [requestUrl, setRequestUrl] = useState('')

  const fixtureUrl = new URL(
    `${import.meta.env.BASE_URL}api/${endpoint}.json`,
    window.location.origin,
  ).toString()

  function send() {
    setLoading(true)
    setStatus(null)
    setLatency(null)
    setBody('')
    setRequestUrl(fixtureUrl)

    later(async () => {
      if (simulation === '404') {
        setLoading(false)
        setStatus(404)
        setLatency(400)
        setBody(
          JSON.stringify(
            { error: 'Not found', resource: endpoint, simulated: true },
            null,
            2,
          ),
        )
        return
      }

      if (simulation === '500') {
        setLoading(false)
        setStatus(500)
        setLatency(400)
        setBody(
          JSON.stringify(
            { error: 'Internal server error', resource: endpoint, simulated: true },
            null,
            2,
          ),
        )
        return
      }

      try {
        const response = await fetch(fixtureUrl, { headers: { Accept: 'application/json' } })
        const text = await response.text()
        setStatus(response.status)
        const parsed: unknown = JSON.parse(text)
        setBody(JSON.stringify(parsed, null, 2))
      } catch {
        setStatus(0)
        setBody(
          JSON.stringify(
            { error: 'The fixture could not be loaded. Check your connection.' },
            null,
            2,
          ),
        )
      } finally {
        setLoading(false)
        setLatency(400)
      }
    }, 400)
  }

  return (
    <ModulePage
      slug="api"
      title="API Lab"
      summary="Static JSON fixtures with published contracts, plus an in-browser request explorer that simulates latency and failure. A static host cannot accept writes, so writable practice runs against a local mock server."
      contract={CONTRACT}
    >
      <div className="demo-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Request explorer</h2>
            <span className="tag">400 ms simulated</span>
          </div>

          <div className="api-controls">
            <div className="field">
              <label className="field-label" htmlFor="api-endpoint">
                Endpoint
              </label>
              <select
                id="api-endpoint"
                value={endpoint}
                onChange={(event) => setEndpoint(event.target.value as Endpoint)}
                data-testid="api-endpoint"
              >
                <option value="users">GET /api/users.json</option>
                <option value="products">GET /api/products.json</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="api-simulate">
                Response
              </label>
              <select
                id="api-simulate"
                value={simulation}
                onChange={(event) => setSimulation(event.target.value as Simulation)}
                data-testid="api-simulate"
              >
                <option value="ok">Real fixture (200)</option>
                <option value="404">Simulate 404</option>
                <option value="500">Simulate 500</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={send}
              disabled={loading}
              data-testid="api-send"
            >
              {loading ? 'Sending...' : 'Send request'}
            </button>
            <span className="small muted" data-testid="api-url">
              {requestUrl === '' ? fixtureUrl : requestUrl}
            </span>
          </div>

          {loading && (
            <p className="loading-line" role="status" data-testid="api-loading">
              Waiting for the simulated latency...
            </p>
          )}

          <dl className="kv">
            <dt>Status</dt>
            <dd className="mono" data-testid="api-status">
              {status === null ? 'No request yet' : status}
            </dd>
            <dt>Latency</dt>
            <dd className="mono" data-testid="api-latency">
              {latency === null ? 'Not measured' : `${latency} ms`}
            </dd>
          </dl>

          {body !== '' && (
            <pre tabIndex={0} className="code-block tall" data-testid="api-body">
              <code>{body}</code>
            </pre>
          )}

          <p className="small muted">
            The simulated failures are generated in the browser and labelled. Assert the
            body, not only the status.
          </p>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Fixture contracts</h2>
          </div>

          <h3 className="mini-heading">/api/users.json</h3>
          <pre tabIndex={0} className="code-block">
            <code>{`{
  "users": [
    { "id": 1, "name": "Ada Lovelace", "email": "ada@example.com", "role": "admin" }
  ],
  "count": 5
}`}</code>
          </pre>

          <h3 className="mini-heading">/api/products.json</h3>
          <pre tabIndex={0} className="code-block">
            <code>{`{
  "products": [
    { "sku": "SKU-0001", "name": "Compact Keyboard", "category": "Hardware", "price": 89, "stock": 42 }
  ],
  "count": 4
}`}</code>
          </pre>

          <div className="panel-foot">
            <a
              className="btn btn-secondary btn-small"
              href={`${import.meta.env.BASE_URL}api/users.json`}
              target="_blank"
              rel="noreferrer"
            >
              Open users fixture
            </a>
            <a
              className="btn btn-secondary btn-small"
              href={`${import.meta.env.BASE_URL}api/qa-playground.postman_collection.json`}
              target="_blank"
              rel="noreferrer"
            >
              Postman collection
            </a>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Local mock server</h2>
            <span className="tag">writable</span>
          </div>
          <p className="small muted">
            The deployed site is read only. Start the bundled mock to practise POST,
            validation and conflict responses.
          </p>
          <pre tabIndex={0} className="code-block">
            <code>{`npm run mock:api

# GET  http://127.0.0.1:4010/users
# POST http://127.0.0.1:4010/users`}</code>
          </pre>
          <p className="small muted">
            A POST body needs a name and an email. Duplicate emails return 409, missing
            fields return 422 and a successful write returns 201 with the created record.
          </p>
        </div>
      </div>
    </ModulePage>
  )
}
