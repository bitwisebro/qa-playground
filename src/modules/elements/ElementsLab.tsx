import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { useTimeout } from '../../core/useTimeout'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Busy button',
    rule: 'Clicking disables the button for 1200 ms and sets aria-busy',
    expected: 'enabled, then disabled, then enabled again',
  },
  {
    subject: 'Tooltip',
    rule: 'Shown on hover and on keyboard focus',
    expected: 'tooltip is visible after focusing tooltip-trigger',
  },
  {
    subject: 'Tabs',
    rule: 'The selected tab carries aria-selected and its panel is the only one shown',
    expected: 'aria-selected="true" on the active tab, false on the rest',
  },
  {
    subject: 'Modal',
    rule: 'Focus moves inside on open, Escape closes it and focus returns to the trigger',
    expected: 'modal-close is focused first; the trigger regains focus after Escape',
  },
  {
    subject: 'Progress',
    rule: 'The bar advances to 100 in steps of 5 and reports aria-valuenow',
    expected: 'aria-valuenow reaches 100',
  },
  {
    subject: 'Context menu',
    rule: 'A right click opens the menu; Escape closes it',
    expected: 'context-menu appears, then disappears after Escape',
  },
  {
    subject: 'Native dialogs',
    rule: 'The confirm dialog reports both answers; the alert is informational',
    expected: 'Record deleted. / Deletion cancelled.',
  },
]

const TABS = [
  {
    id: 'overview',
    label: 'Overview',
    body: 'The overview panel. Every tab has a stable id, so a test can stay out of the label text.',
  },
  {
    id: 'activity',
    label: 'Activity',
    body: 'The activity panel. Arrow keys move between tabs when the tablist has focus.',
  },
  {
    id: 'settings',
    label: 'Settings',
    body: 'The settings panel. Only the selected tab is exposed as aria-selected="true".',
  },
]

export function ElementsLab() {
  const [busy, setBusy] = useState(false)
  const later = useTimeout()

  const [tooltip, setTooltip] = useState(false)

  const [tab, setTab] = useState(TABS[0]?.id ?? 'overview')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const [modalOpen, setModalOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const [progress, setProgress] = useState(0)
  const [running, setRunning] = useState(false)

  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('No interaction yet.')

  const activeTab = TABS.find((entry) => entry.id === tab) ?? TABS[0]

  useEffect(() => {
    if (modalOpen) {
      closeRef.current?.focus()
    }
  }, [modalOpen])

  useEffect(() => {
    if (!modalOpen) return
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setModalOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [modalOpen])

  useEffect(() => {
    if (!running || progress >= 100) return
    const timer = window.setTimeout(() => {
      setProgress((current) => Math.min(100, current + 5))
    }, 100)
    return () => window.clearTimeout(timer)
  }, [running, progress])

  useEffect(() => {
    if (!menuOpen) return
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const delta = event.key === 'ArrowRight' ? 1 : -1
    const nextIndex = (index + delta + TABS.length) % TABS.length
    const next = TABS[nextIndex]
    if (next === undefined) return
    setTab(next.id)
    tabRefs.current[nextIndex]?.focus()
  }

  function closeModal() {
    setModalOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <ModulePage
      slug="elements"
      title="Web Elements"
      summary="The widgets that show up in real applications: a button with a busy state, a tooltip, tabs, a modal with focus management, a progress bar, a context menu and the only native browser dialogs on the site."
      contract={CONTRACT}
    >
      <div className="demo-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Busy button</h2>
            <span className="tag">1200 ms</span>
          </div>
          <p className="small muted">
            The button reports its own state with aria-busy while the action runs.
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              aria-busy={busy}
              onClick={() => {
                setBusy(true)
                later(() => setBusy(false), 1200)
              }}
              data-testid="busy-button"
            >
              {busy ? 'Saving...' : 'Save changes'}
            </button>
          </div>
          <p className="small muted" data-testid="busy-state">
            {busy ? 'Busy' : 'Ready'}
          </p>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Tooltip</h2>
          </div>
          <p className="small muted">
            Hover or focus the trigger. A tooltip that only works on hover is a defect.
          </p>
          <div className="tooltip-wrap">
            <button
              type="button"
              className="btn btn-secondary"
              onMouseEnter={() => setTooltip(true)}
              onMouseLeave={() => setTooltip(false)}
              onFocus={() => setTooltip(true)}
              onBlur={() => setTooltip(false)}
              aria-describedby={tooltip ? 'tooltip-text' : undefined}
              data-testid="tooltip-trigger"
            >
              Keyboard focusable
            </button>
            {tooltip && (
              <span role="tooltip" id="tooltip-text" className="tooltip" data-testid="tooltip">
                Tooltips must survive keyboard focus.
              </span>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Tabs</h2>
          </div>
          <div className="tabs" role="tablist" aria-label="Demo tabs">
            {TABS.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                id={`tab-${entry.id}`}
                aria-selected={tab === entry.id}
                aria-controls={`panel-${entry.id}`}
                tabIndex={tab === entry.id ? 0 : -1}
                className={`tab ${tab === entry.id ? 'tab-active' : ''}`}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                onClick={() => setTab(entry.id)}
                onKeyDown={(event) => handleTabKey(event, index)}
                data-testid={`tab-${entry.id}`}
              >
                {entry.label}
              </button>
            ))}
          </div>
          {activeTab !== undefined && (
            <div
              role="tabpanel"
              id={`panel-${activeTab.id}`}
              aria-labelledby={`tab-${activeTab.id}`}
              className="tab-panel"
              data-testid="tab-panel"
            >
              {activeTab.body}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Modal</h2>
          </div>
          <p className="small muted">
            Focus starts on the close button, Escape closes the dialog and focus returns to
            the trigger.
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              ref={triggerRef}
              onClick={() => setModalOpen(true)}
              data-testid="modal-open"
            >
              Open dialog
            </button>
          </div>
          {modalOpen && (
            <div className="modal-backdrop">
              <div
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                data-testid="modal"
              >
                <div className="panel-head">
                  <h2 id="modal-title">Confirm your choice</h2>
                </div>
                <p>
                  Focus is trapped conceptually: the close button is focused on open and
                  returns to the trigger when the dialog closes.
                </p>
                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    ref={closeRef}
                    onClick={closeModal}
                    data-testid="modal-close"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Progress</h2>
            <span className="tag">100 ms per step</span>
          </div>
          <p className="small muted">
            The value is exposed to assistive technology, so assert the attribute rather
            than a pixel width.
          </p>
          <div
            className="progress"
            role="progressbar"
            aria-label="Import progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            data-testid="progress"
          >
            <span style={{ width: `${progress}%` }} />
          </div>
          <p className="mono small" data-testid="progress-value">
            {progress}%
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setProgress(0)
                setRunning(true)
              }}
              disabled={running}
              data-testid="progress-start"
            >
              Start
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setProgress(0)
                setRunning(false)
              }}
              data-testid="progress-reset"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Context menu</h2>
          </div>
          <p className="small muted">
            Right click inside the area. Escape closes the menu.
          </p>
          <div
            className="context-area"
            onContextMenu={(event) => {
              event.preventDefault()
              setMenuOpen(true)
            }}
            data-testid="context-area"
          >
            Right click here
            {menuOpen && (
              <div className="context-menu" role="menu" data-testid="context-menu">
                <button
                  type="button"
                  role="menuitem"
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false)
                    setNotice('Copy selected.')
                  }}
                  data-testid="menu-copy"
                >
                  Copy
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="menu-item"
                  onClick={() => {
                    setMenuOpen(false)
                    setNotice('Inspect selected.')
                  }}
                  data-testid="menu-inspect"
                >
                  Inspect
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Native dialogs</h2>
            <span className="tag">Only on this page</span>
          </div>
          <p className="small muted">
            This is the only module that calls alert, confirm or prompt, so every other
            spec can stay free of dialog handlers.
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                const accepted = window.confirm('Delete record 42?')
                setNotice(accepted ? 'Record deleted.' : 'Deletion cancelled.')
              }}
              data-testid="confirm-button"
            >
              Ask to delete
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.alert('This is an alert dialog.')}
              data-testid="alert-button"
            >
              Show alert
            </button>
          </div>
        </div>
      </div>

      <p className="small muted interaction-notice" role="status" data-testid="elements-notice">
        {notice}
      </p>
    </ModulePage>
  )
}
