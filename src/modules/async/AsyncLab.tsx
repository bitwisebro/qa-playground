import { useEffect, useState } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { useTimeout } from '../../core/useTimeout'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Delayed panel',
    rule: 'Loads 1200 ms after the button is pressed',
    expected: 'async-loading appears first, async-panel replaces it',
  },
  {
    subject: 'Skeleton',
    rule: 'The profile skeleton shows for 800 ms before the data',
    expected: 'async-skeleton visible, then async-profile',
  },
  {
    subject: 'Polling counter',
    rule: 'Start increments every 500 ms; Stop freezes the value',
    expected: 'polling-value changes after Start and stops changing after Stop',
  },
  {
    subject: 'Toast',
    rule: 'Removes itself after 4000 ms, or immediately on dismiss',
    expected: 'toast is gone after four seconds',
  },
  {
    subject: 'Debounced search',
    rule: 'Results update 400 ms after the last keystroke',
    expected: 'async-results shows only the final query',
  },
  {
    subject: 'Double submit',
    rule: 'The order button is disabled for 900 ms after the first click',
    expected: 'Only one order is created from two clicks',
  },
]

const FRUITS = [
  'Apple',
  'Apricot',
  'Banana',
  'Blackberry',
  'Blueberry',
  'Cherry',
  'Clementine',
  'Date',
  'Elderberry',
  'Fig',
  'Grape',
  'Kiwi',
  'Lemon',
  'Lime',
  'Mango',
  'Melon',
  'Orange',
  'Peach',
  'Pear',
  'Plum',
]

function DelayedPanel() {
  const [state, setState] = useState<'idle' | 'loading' | 'loaded'>('idle')
  const later = useTimeout()

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Delayed panel</h2>
        <span className="tag">1200 ms</span>
      </div>
      <p className="small muted">
        The panel appears 1.2 seconds after the request starts. Wait for the element, not
        for the clock.
      </p>
      <div className="form-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setState('loading')
            later(() => setState('loaded'), 1200)
          }}
          data-testid="async-load"
        >
          Load panel
        </button>
      </div>
      <div className="async-stage">
        {state === 'loading' && (
          <p className="loading-line" role="status" data-testid="async-loading">
            Loading panel...
          </p>
        )}
        {state === 'loaded' && (
          <p className="notice notice-success" data-testid="async-panel">
            Panel loaded. This content replaced the loading state.
          </p>
        )}
      </div>
    </div>
  )
}

function SkeletonProfile() {
  const [state, setState] = useState<'idle' | 'loading' | 'loaded'>('idle')
  const later = useTimeout()

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Skeleton state</h2>
        <span className="tag">800 ms</span>
      </div>
      <p className="small muted">
        Assert the skeleton before the content. A test that only checks the end cannot
        prove the loading state exists.
      </p>
      <div className="form-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setState('loading')
            later(() => setState('loaded'), 800)
          }}
          data-testid="async-profile-load"
        >
          Load profile
        </button>
      </div>
      <div className="async-stage">
        {state === 'loading' && (
          <div className="skeleton" aria-hidden="true" data-testid="async-skeleton">
            <span className="skeleton-line" />
            <span className="skeleton-line short" />
          </div>
        )}
        {state === 'loaded' && (
          <dl className="kv" data-testid="async-profile">
            <dt>Name</dt>
            <dd>Nadia Okafor</dd>
            <dt>Team</dt>
            <dd>Quality Engineering</dd>
          </dl>
        )}
      </div>
    </div>
  )
}

function PollingCounter() {
  const [running, setRunning] = useState(false)
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!running) return
    const interval = window.setInterval(() => {
      setValue((current) => current + 1)
    }, 500)
    return () => window.clearInterval(interval)
  }, [running])

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Polling counter</h2>
        <span className="tag">500 ms tick</span>
      </div>
      <p className="small muted">
        The counter increments every half second while it runs. Assert a change, then
        assert that Stop freezes it.
      </p>
      <p className="stat-value mono" data-testid="polling-value">
        {value}
      </p>
      <div className="form-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setValue(0)
            setRunning(true)
          }}
          data-testid="polling-start"
        >
          Start
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setRunning(false)}
          disabled={!running}
          data-testid="polling-stop"
        >
          Stop
        </button>
      </div>
    </div>
  )
}

function ToastDemo() {
  const [shown, setShown] = useState(false)
  const later = useTimeout()

  function show() {
    setShown(true)
    later(() => setShown(false), 4000)
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Auto-dismiss toast</h2>
        <span className="tag">4000 ms</span>
      </div>
      <p className="small muted">
        The toast removes itself after four seconds. Dismissing it early is also
        supported, so the test should not depend on the timer.
      </p>
      <div className="form-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={show}
          data-testid="toast-trigger"
        >
          Show toast
        </button>
      </div>
      <div className="async-stage" aria-live="polite">
        {shown && (
          <div className="toast" role="status" data-testid="toast">
            <span>Saved to drafts.</span>
            <button
              type="button"
              className="btn btn-quiet btn-small"
              onClick={() => setShown(false)}
              data-testid="toast-dismiss"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function DebouncedSearch() {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 400)
    return () => window.clearTimeout(timer)
  }, [query])

  const results = FRUITS.filter((fruit) =>
    fruit.toLowerCase().includes(debounced.trim().toLowerCase()),
  )

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Debounced search</h2>
        <span className="tag">400 ms debounce</span>
      </div>
      <div className="field">
        <label className="field-label" htmlFor="async-search">
          Fruit
        </label>
        <input
          id="async-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          data-testid="async-search"
        />
        <p className="field-hint">
          Results follow 400 ms after the last keystroke. The field restarts its own
          timer on every input.
        </p>
      </div>
      <p className="small" data-testid="async-results">
        {debounced.trim() === ''
          ? `${FRUITS.length} fruits available`
          : `${results.length} result${results.length === 1 ? '' : 's'} for "${debounced.trim()}"`}
      </p>
      {debounced.trim() !== '' && (
        <ul className="inline-list" data-testid="async-result-list">
          {results.map((fruit) => (
            <li key={fruit} className="tag">
              {fruit}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function DoubleSubmit() {
  const [busy, setBusy] = useState(false)
  const [orders, setOrders] = useState(0)
  const later = useTimeout()

  function handleClick() {
    if (busy) return
    setBusy(true)
    setOrders((current) => current + 1)
    later(() => setBusy(false), 900)
  }

  return (
    <div className="panel">
      <div className="panel-head">
        <h2>Double submit protection</h2>
        <span className="tag">900 ms lock</span>
      </div>
      <p className="small muted">
        The button disables for 900 ms after a click, so a double click creates one order.
      </p>
      <p className="stat-value mono" data-testid="order-count">
        {orders} {orders === 1 ? 'order' : 'orders'}
      </p>
      <div className="form-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleClick}
          disabled={busy}
          aria-busy={busy}
          data-testid="order-submit"
        >
          {busy ? 'Placing order...' : 'Place order'}
        </button>
      </div>
    </div>
  )
}

export function AsyncLab() {
  return (
    <ModulePage
      slug="async"
      title="Async and Waits"
      summary="Declared delays, skeleton states, polling, a debounced search, an auto-dismissing toast and double submit protection. Every duration is written on the page, so waiting is a design decision rather than a guess."
      contract={CONTRACT}
    >
      <div className="demo-grid">
        <DelayedPanel />
        <SkeletonProfile />
        <PollingCounter />
        <ToastDemo />
        <DebouncedSearch />
        <DoubleSubmit />
      </div>
    </ModulePage>
  )
}
