import { useState, type KeyboardEvent } from 'react'
import { ModulePage, type ContractRow } from '../../components/ModulePage'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Clean pages',
    rule: 'Every module except this one has zero WCAG 2.2 AA violations under axe',
    expected: 'A new violation on any other module breaks its axe assertion',
  },
  {
    subject: 'Listbox',
    rule: 'Arrow keys move selection, Home and End jump to the ends',
    expected: 'a11y-selected follows the keyboard, aria-selected stays on one option',
  },
  {
    subject: 'Focus order',
    rule: 'Tab order follows the visual order of the three focus targets',
    expected: 'a11y-focus-1 → a11y-focus-2 → a11y-focus-3',
  },
  {
    subject: 'Labelled defects',
    rule: 'Each defect names the axe rule it must trigger',
    expected: 'image-alt, label, link-name, button-name',
  },
  {
    subject: 'Defect scope',
    rule: 'Defects exist only inside the marked blocks, not in the shell',
    expected: 'defect-* elements carry a data-rule attribute',
  },
]

const OPTIONS = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo']

const DEFECTS = [
  {
    rule: 'image-alt',
    title: 'Image with no alt attribute',
    detail: 'A decorative image should have alt="" and an informative one should describe its purpose.',
  },
  {
    rule: 'label',
    title: 'Input with no label',
    detail: 'A visible label, aria-label or aria-labelledby is required.',
  },
  {
    rule: 'link-name',
    title: 'Link with no accessible name',
    detail: 'An empty anchor is announced as link with no destination name.',
  },
  {
    rule: 'button-name',
    title: 'Icon button with no accessible name',
    detail: 'The visual glyph is hidden from assistive technology, leaving the button unnamed.',
  },
]

export function A11yLab() {
  const [selected, setSelected] = useState(0)

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setSelected((current) => Math.min(OPTIONS.length - 1, current + 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setSelected((current) => Math.max(0, current - 1))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setSelected(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setSelected(OPTIONS.length - 1)
    }
  }

  return (
    <ModulePage
      slug="a11y"
      title="Accessibility Lab"
      summary="A keyboard-only listbox, a focus order check and four labelled defects. This is the one module allowed to fail automated accessibility checks, and every defect names the rule it triggers."
      contract={CONTRACT}
    >
      <div className="notice notice-info">
        <h3>This page is expected to fail axe</h3>
        <p>
          The defects are intentional and confined to the marked blocks below. Every other
          module is asserted clean against the WCAG 2.2 AA rule set.
        </p>
      </div>

      <div className="demo-grid">
        <div className="panel">
          <div className="panel-head">
            <h2>Keyboard listbox</h2>
            <span className="tag">no mouse</span>
          </div>
          <p className="small muted">
            Focus the list, then use Arrow Up, Arrow Down, Home and End. Selection is
            reported with aria-selected and the active descendant.
          </p>
          <ul
            className="listbox"
            role="listbox"
            aria-label="Keyboard practice list"
            tabIndex={0}
            aria-activedescendant={`a11y-option-${selected}`}
            onKeyDown={handleKeyDown}
            data-testid="a11y-listbox"
          >
            {OPTIONS.map((option, index) => (
              <li
                key={option}
                id={`a11y-option-${index}`}
                role="option"
                aria-selected={index === selected}
                className={`listbox-option ${index === selected ? 'listbox-selected' : ''}`}
                onClick={() => setSelected(index)}
                data-testid={`a11y-option-${index}`}
              >
                {option}
              </li>
            ))}
          </ul>
          <p className="mono small" data-testid="a11y-selected">
            Selected: {OPTIONS[selected]}
          </p>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2>Focus order</h2>
          </div>
          <p className="small muted">
            Start the check, then press Tab three times. Focus should follow visual order.
          </p>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => document.getElementById('a11y-focus-1')?.focus()}
              data-testid="a11y-focus-start"
            >
              Focus the first control
            </button>
          </div>
          <div className="focus-row">
            <button
              type="button"
              id="a11y-focus-1"
              className="btn btn-secondary"
              data-testid="a11y-focus-1"
            >
              First control
            </button>
            <input
              id="a11y-focus-2"
              aria-label="Second control"
              placeholder="Second control"
              data-testid="a11y-focus-2"
            />
            <button
              type="button"
              id="a11y-focus-3"
              className="btn btn-secondary"
              data-testid="a11y-focus-3"
            >
              Third control
            </button>
          </div>
        </div>
      </div>

      <section className="section" id="a11y-defects" aria-labelledby="defects-heading">
        <div className="section-head">
          <h2 id="defects-heading">Labelled defects</h2>
          <span className="section-note">Four rules, four blocks</span>
        </div>

        <div className="defect-grid">
          {DEFECTS.map((defect) => (
            <div
              className="panel defect-card"
              key={defect.rule}
              data-testid={`defect-${defect.rule}`}
              data-rule={defect.rule}
            >
              <h3>{defect.title}</h3>
              <p className="small muted">{defect.detail}</p>
              <p className="mono small">
                Expected axe rule: <strong>{defect.rule}</strong>
              </p>

              <div className="defect-demo">
                {defect.rule === 'image-alt' && (
                  <img
                    src={`${import.meta.env.BASE_URL}favicon.svg`}
                    width={40}
                    height={40}
                    data-testid="defect-img"
                  />
                )}
                {defect.rule === 'label' && (
                  <input type="checkbox" data-testid="defect-input" />
                )}
                {defect.rule === 'link-name' && (
                  <a href="#a11y-defects" data-testid="defect-link" />
                )}
                {defect.rule === 'button-name' && (
                  <button type="button" className="btn btn-secondary" data-testid="defect-button">
                    <span aria-hidden="true">×</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="table-wrap">
          <table className="table">
            <caption className="visually-hidden">Defect catalogue and the rule each one triggers</caption>
            <thead>
              <tr>
                <th scope="col">Defect</th>
                <th scope="col">axe rule</th>
                <th scope="col">Where</th>
              </tr>
            </thead>
            <tbody>
              {DEFECTS.map((defect) => (
                <tr key={defect.rule}>
                  <td>{defect.title}</td>
                  <td className="mono">{defect.rule}</td>
                  <td className="mono">defect-{defect.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </ModulePage>
  )
}
