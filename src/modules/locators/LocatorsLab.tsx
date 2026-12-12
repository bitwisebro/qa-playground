import { Fragment, useState } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Duplicate buttons',
    rule: 'Three cards each contain a button named Delete',
    expected: 'Scope to the card first: card-2 → button Delete',
  },
  {
    subject: 'Nested badges',
    rule: 'The third card contains a badge two levels down',
    expected: 'chain locators from the card, never from the page',
  },
  {
    subject: 'Hidden duplicate',
    rule: 'Two elements share the label Duplicate label; one is visually hidden',
    expected: 'duplicate-visible is visible, duplicate-hidden is not',
  },
  {
    subject: 'Whitespace',
    rule: 'One label contains runs of extra whitespace',
    expected: 'Text matching normalises whitespace; exact matching does not',
  },
  {
    subject: 'Dynamic ids',
    rule: 'The target id changes on every render and is never stable',
    expected: 'Use data-testid="dynamic-target", not the id attribute',
  },
  {
    subject: 'Reveal mode',
    rule: 'The toggle prints the selector the module author intended',
    expected: 'locators-reveal toggles the selector list',
  },
]

interface Card {
  id: number
  title: string
  note: string
}

const CARDS: Card[] = [
  { id: 1, title: 'Item one', note: 'First card, first delete button.' },
  { id: 2, title: 'Item two', note: 'Second card. The one most people click by mistake.' },
  { id: 3, title: 'Item three', note: 'Third card, holds the nested badge.' },
]

const ROWS = [
  { id: 'row-a', owner: 'Orion', value: '18' },
  { id: 'row-b', owner: 'Vega', value: '42' },
  { id: 'row-c', owner: 'Lyra', value: '7' },
  { id: 'row-d', owner: 'Orion', value: '31' },
]

const REVEAL = [
  {
    label: 'Delete in the second card',
    selector: "getByTestId('card-2').getByRole('button', { name: 'Delete' })",
  },
  {
    label: 'Nested badge',
    selector: "getByTestId('card-3').getByTestId('card-3-badge')",
  },
  {
    label: 'Visible duplicate label',
    selector: "getByTestId('duplicate-visible')",
  },
  {
    label: 'Whitespace label',
    selector: "getByText('Save changes', { exact: false })",
  },
  {
    label: 'Dynamic target',
    selector: "getByTestId('dynamic-target')",
  },
  {
    label: 'Orion row with value 31',
    selector: "getByTestId('locator-row').filter({ hasText: 'Orion' }).filter({ hasText: '31' })",
  },
]

export function LocatorsLab() {
  const [reveal, setReveal] = useState(false)
  const [lastAction, setLastAction] = useState('No action yet.')
  const [render, setRender] = useState(1)

  return (
    <ModulePage
      slug="locators"
      title="Locator Hell"
      summary="A deliberately awkward page: repeated button names, nested repeats, a hidden duplicate, padded label text and ids that change on every render. Stable test ids exist for every target, so the lesson is about scoping, not guessing."
      contract={CONTRACT}
    >
      <div className="panel">
        <div className="panel-head">
          <h2>Selector reveal</h2>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setReveal(!reveal)}
            aria-pressed={reveal}
            data-testid="locators-reveal"
          >
            {reveal ? 'Hide selectors' : 'Show selectors'}
          </button>
        </div>
        {reveal ? (
          <dl className="kv" data-testid="locator-reveal-list">
            {REVEAL.map((item) => (
              <Fragment key={item.label}>
                <dt>{item.label}</dt>
                <dd>
                  <code>{item.selector}</code>
                </dd>
              </Fragment>
            ))}
          </dl>
        ) : (
          <p className="small muted">
            Reveal shows the intended selector for each awkward element. It is a hint, not
            the only correct answer.
          </p>
        )}
        <div className="panel-foot">
          <span className="small muted" data-testid="locators-action">
            {lastAction}
          </span>
        </div>
      </div>

      <section className="section" aria-labelledby="cards-heading">
        <div className="section-head">
          <h2 id="cards-heading">Repeated components</h2>
          <span className="section-note">Identical button text, different owners</span>
        </div>

        <div className="card-grid">
          {CARDS.map((card) => (
            <article className="demo-card" key={card.id} data-testid={`card-${card.id}`}>
              <h3>{card.title}</h3>
              <p className="small muted">{card.note}</p>
              {card.id === 3 ? (
                <p className="nested-repeat">
                  <span className="muted small">Owner</span>
                  <span className="badge badge-planned" data-testid="card-3-badge">
                    Nested badge
                  </span>
                </p>
              ) : null}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setLastAction(`Delete requested for ${card.title}.`)}
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="awkward-heading">
        <div className="section-head">
          <h2 id="awkward-heading">Awkward targets</h2>
          <span className="section-note">Every one has a stable test id</span>
        </div>

        <div className="stack">
          <div className="panel">
            <h3>Duplicate label</h3>
            <p className="small muted">
              Both elements contain the same text. One is visually hidden.
            </p>
            <p>
              <span hidden data-testid="duplicate-hidden">
                Duplicate label
              </span>
              <span data-testid="duplicate-visible">Duplicate label</span>
            </p>
          </div>

          <div className="panel">
            <h3>Padded label</h3>
            <p className="small muted">
              The markup contains runs of spaces. Rendered text collapses them.
            </p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setLastAction('Whitespace button clicked.')}
              data-testid="whitespace-button"
            >
              {'   Save    changes   '}
            </button>
          </div>

          <div className="panel">
            <h3>Dynamic id</h3>
            <p className="small muted">
              The target id is derived from a render counter, so it is never stable.
            </p>
            <p className="mono" id={`dyn-${render}`} data-testid="dynamic-target">
              dyn-{render}
            </p>
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setRender(render + 1)}
                data-testid="dynamic-rerender"
              >
                Re-render section
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="rows-heading">
        <div className="section-head">
          <h2 id="rows-heading">Rows by content</h2>
          <span className="section-note">Two rows share an owner</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <caption className="visually-hidden">Rows used for content based selection</caption>
            <thead>
              <tr>
                <th scope="col">Owner</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.id} data-testid="locator-row">
                  <td>{row.owner}</td>
                  <td className="mono">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </ModulePage>
  )
}
