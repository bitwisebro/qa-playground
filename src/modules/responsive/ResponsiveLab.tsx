import { useState } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Breakpoint navigation',
    rule: 'Above 699 px the link list is visible; below it, the select is visible',
    expected: 'responsive-desktop and responsive-mobile never both visible',
  },
  {
    subject: 'Off-canvas panel',
    rule: 'Closed means inert and hidden; open means focusable and visible',
    expected: 'responsive-panel has the inert attribute while closed',
  },
  {
    subject: 'Overflow container',
    rule: 'The wide table scrolls inside its own container, not the page',
    expected: 'overflow-last-cell is reachable by scrolling the container',
  },
  {
    subject: 'Viewport only',
    rule: 'The narrow-only note disappears above 600 px',
    expected: 'viewport-only is hidden on desktop',
  },
  {
    subject: 'Page width',
    rule: 'The document never scrolls horizontally',
    expected: 'documentElement.scrollWidth equals clientWidth',
  },
]

const COLUMNS = ['SKU', 'Name', 'Category', 'Price', 'Stock', 'Status', 'Owner', 'Updated']

const WIDE_ROWS = [
  ['SKU-0001', 'Compact Keyboard', 'Hardware', '$89.00', '42', 'In stock', 'Ada', '2026-01-04'],
  ['SKU-0002', 'Rugged Dock', 'Hardware', '$149.00', '8', 'Low stock', 'Grace', '2026-01-06'],
  ['SKU-0003', 'Monitor Arm', 'Accessories', '$64.00', '0', 'Backorder', 'Alan', '2026-01-09'],
]

export function ResponsiveLab() {
  const [panelOpen, setPanelOpen] = useState(false)
  const [choice, setChoice] = useState('overview')

  return (
    <ModulePage
      slug="responsive"
      title="Responsive and Layout"
      summary="Breakpoint dependent navigation, an off-canvas panel that is inert while closed, an overflow container with a wide table, and a control that only exists on narrow screens. Resize is the action under test."
      contract={CONTRACT}
    >
      <div className="panel">
        <div className="panel-head">
          <h2>Breakpoint navigation</h2>
          <span className="tag">700 px</span>
        </div>
        <p className="small muted">
          Both controls are always in the DOM. CSS decides which one is usable.
        </p>

        <nav className="responsive-desktop" aria-label="Responsive demo links">
          <ul className="inline-list">
            {['Overview', 'Reports', 'Settings', 'Help'].map((label) => (
              <li key={label}>
                <a href="#responsive" className="btn btn-secondary btn-small">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="responsive-mobile">
          <label className="field-label" htmlFor="responsive-select">
            Section
          </label>
          <select
            id="responsive-select"
            value={choice}
            onChange={(event) => setChoice(event.target.value)}
            data-testid="responsive-mobile"
          >
            <option value="overview">Overview</option>
            <option value="reports">Reports</option>
            <option value="settings">Settings</option>
            <option value="help">Help</option>
          </select>
        </div>
        <p className="small muted" data-testid="responsive-choice">
          Selected section: {choice}
        </p>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Off-canvas panel</h2>
          <span className="tag">inert while closed</span>
        </div>
        <div className="offcanvas-stage" id="responsive">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setPanelOpen(true)}
            aria-expanded={panelOpen}
            aria-controls="responsive-panel"
            data-testid="panel-open"
          >
            Open panel
          </button>
          <p className="small muted">
            The panel slides in from the left. While closed it is inert, so a keyboard
            cannot reach its contents.
          </p>

          <aside
            className="offcanvas"
            id="responsive-panel"
            data-open={panelOpen ? 'true' : 'false'}
            inert={!panelOpen}
            data-testid="responsive-panel"
          >
            <div className="panel-head">
              <h2>Filters</h2>
              <button
                type="button"
                className="btn btn-quiet btn-small"
                onClick={() => setPanelOpen(false)}
                data-testid="panel-close"
              >
                Close
              </button>
            </div>
            <ul className="plain-list">
              <li>Only open items</li>
              <li>Owning team: Quality</li>
              <li>Updated this week</li>
            </ul>
          </aside>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h2>Overflow container</h2>
          <span className="tag">scrolls horizontally</span>
        </div>
        <p className="small muted">
          The table is wider than the container. Scroll the container, not the page.
        </p>
        <div
          className="responsive-overflow"
          data-testid="responsive-overflow"
          tabIndex={0}
          role="region"
          aria-label="Wide products table"
        >
          <table className="table">
            <caption className="visually-hidden">Wide table used for overflow practice</caption>
            <thead>
              <tr>
                {COLUMNS.map((column) => (
                  <th scope="col" key={column}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {WIDE_ROWS.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, index) => (
                    <td
                      key={`${row[0]}-${index}`}
                      className={index === row.length - 1 ? 'mono' : undefined}
                      data-testid={
                        row[0] === 'SKU-0001' && index === row.length - 1
                          ? 'overflow-last-cell'
                          : undefined
                      }
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel viewport-only" data-testid="viewport-only">
        <h2>Narrow screens only</h2>
        <p>
          This panel is display none above 600 px. Assert visibility, not presence in the
          DOM, because it stays mounted at every width.
        </p>
      </div>
    </ModulePage>
  )
}
