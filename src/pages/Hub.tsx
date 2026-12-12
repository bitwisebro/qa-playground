import { useState } from 'react'
import { Link } from 'react-router-dom'
import { READY_COUNT, MODULES, TIER_TITLES, type Tier } from '../content/modules'
import { readDataSnapshot, type DataSnapshotEntry } from '../core/storage'
import { useReset } from '../app/ResetProvider'

const TIERS: Tier[] = [1, 2, 3, 4]

const CONTRACT_RULES = [
  {
    title: 'Stable selectors',
    body: 'Every meaningful element carries a data-testid that does not change between releases. Ids and names are stable too, so Selenium teams are not locked out.',
  },
  {
    title: 'Declared behaviour',
    body: 'Each module publishes the behaviour it guarantees, including exact validation messages and artificial delays. A red test means something.',
  },
  {
    title: 'Deterministic data',
    body: 'Seed data is generated from a fixed seed, so row counts and values are identical on every run and every machine.',
  },
  {
    title: 'One reset',
    body: 'window.qa.reset() clears every qap:data: key and remounts the module. Preferences survive, so theme assertions stay stable.',
  },
  {
    title: 'Quarantined defects',
    body: 'Deliberate bugs live in one catalogued area. Clean modules stay clean, so an app defect is never confused with a test defect.',
  },
]

function truncate(value: unknown): string {
  const text = typeof value === 'string' ? value : JSON.stringify(value)
  if (text === undefined) return String(value)
  return text.length > 90 ? `${text.slice(0, 90)}...` : text
}

export function Hub() {
  const { reset } = useReset()
  const [snapshot, setSnapshot] = useState<DataSnapshotEntry[]>(() => readDataSnapshot())

  function handleReset() {
    reset()
    setSnapshot(readDataSnapshot())
  }

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Test automation practice</span>
        <h1>QA Playground</h1>
        <p className="lead">
          A small static site for practising UI automation. Selectors are stable,
          delays are declared, data is seeded, and one call resets everything. Every
          page is also a working reference for what the page promises to do.
        </p>
        <div className="page-actions">
          <Link className="btn btn-primary" to="/modules/forms" data-testid="open-forms">
            Open Forms Lab
          </Link>
          <a className="btn btn-secondary" href="#the-contract">
            Read the contract
          </a>
        </div>
      </div>

      <div className="split">
        <section aria-labelledby="modules-heading">
          <div className="section-head">
            <h2 id="modules-heading">Modules</h2>
            <span className="section-note">
              {READY_COUNT} ready, {MODULES.length - READY_COUNT} planned
            </span>
          </div>

          {TIERS.map((tier) => {
            const entries = MODULES.filter((entry) => entry.tier === tier)
            return (
              <div className="tier" key={tier}>
                <div className="tier-head">
                  <h3>{TIER_TITLES[tier]}</h3>
                  <span className="tier-label">
                    {entries.length} {entries.length === 1 ? 'module' : 'modules'}
                  </span>
                </div>
                <ul className="module-list">
                  {entries.map((entry) => (
                    <li
                      className="module-row"
                      key={entry.slug}
                      data-testid={`module-${entry.slug}`}
                    >
                      <h4 className="module-title">
                        {entry.path ? (
                          <Link to={entry.path}>{entry.title}</Link>
                        ) : (
                          entry.title
                        )}
                      </h4>
                      <span className="module-status">
                        <span
                          className={
                            entry.status === 'ready' ? 'badge badge-ready' : 'badge badge-planned'
                          }
                        >
                          {entry.status === 'ready' ? 'Ready' : `Planned ${entry.phase}`}
                        </span>
                      </span>
                      <p className="module-summary">{entry.summary}</p>
                      <div className="module-meta">
                        {entry.skills.map((skill) => (
                          <span className="tag" key={skill}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </section>

        <aside aria-labelledby="run-heading">
          <div className="panel">
            <div className="panel-head">
              <h2 id="run-heading">Run it locally</h2>
            </div>
            <pre>
              <code>{`npm install
npm run dev

npm run build
npm run test:e2e`}</code>
            </pre>
            <div className="panel-foot">
              <span className="small muted">
                Dev server at <code>localhost:5173/qa-playground/</code>. Playwright runs
                against the production build on port 4173.
              </span>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h2>Playground data</h2>
              <span className="mono small muted" data-testid="data-key-count">
                {snapshot.length} {snapshot.length === 1 ? 'key' : 'keys'}
              </span>
            </div>

            {snapshot.length === 0 ? (
              <p className="empty-state" data-testid="data-empty">
                Nothing stored yet. Submitting the contact form writes a
                <code> qap:data:</code> key you can inspect and clear.
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <caption className="visually-hidden">
                    Keys currently stored in localStorage under qap:data:
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Key</th>
                      <th scope="col">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {snapshot.map((entry) => (
                      <tr key={entry.key} data-testid="data-row">
                        <td>{entry.key}</td>
                        <td title={JSON.stringify(entry.value)}>{truncate(entry.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="panel-foot">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
                data-testid="reset-data"
              >
                Reset data
              </button>
              <span className="small muted">Same call as window.qa.reset()</span>
            </div>
          </div>
        </aside>
      </div>

      <section className="section" id="the-contract" aria-labelledby="contract-heading">
        <div className="section-head">
          <h2 id="contract-heading">The contract</h2>
          <span className="section-note">What every module guarantees</span>
        </div>
        <ol>
          {CONTRACT_RULES.map((rule) => (
            <li key={rule.title} data-testid="contract-rule">
              <strong>{rule.title}.</strong> {rule.body}
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="status-heading">
        <div className="section-head">
          <h2 id="status-heading">Build status</h2>
          <span className="section-note">Shipped in phases, reviewed between each</span>
        </div>
        <p className="prose">
          P0 is the foundation: this shell, the reset, the design system, the Forms Lab
          slice, the reference tests and the Pages pipeline. P1 adds Auth and Session and
          the Tables Lab. P2 covers locators and timing. P3 covers data and integration.
          P4 covers accessibility automation, responsive assertions, network interception
          and the Bug Zone.
        </p>
      </section>
    </>
  )
}
