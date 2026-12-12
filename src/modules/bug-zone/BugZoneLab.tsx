import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { DEFECTS, defectsBySeverity, type Severity } from './defects'

const CONTRACT: ContractRow[] = [
  {
    subject: 'Catalogue',
    rule: 'Exactly twelve known defects, each with an id, severity and expected behaviour',
    expected: 'QA-001 through QA-012',
  },
  {
    subject: 'Page and catalogue agree',
    rule: 'Every catalogue entry is rendered with its id in data-defect-id',
    expected: 'The rendered id set equals the catalogue id set',
  },
  {
    subject: 'Demo defect',
    rule: 'The order total demo ships the documented mistake',
    expected: 'bug-total reads $190.00, while the correct total is $180.00',
  },
  {
    subject: 'Annotations',
    rule: 'A failing assertion for a known defect is annotated, not deleted',
    expected: 'test.fail() keeps the suite green and the defect visible',
  },
  {
    subject: 'Scope',
    rule: 'No other module carries a deliberate defect',
    expected: 'A failure outside this catalogue is a real regression',
  },
]

const SEVERITIES: Severity[] = ['high', 'medium', 'low']

const SEVERITY_LABEL: Record<Severity, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export function BugZoneLab() {
  const grouped = defectsBySeverity()

  return (
    <ModulePage
      slug="bug-zone"
      title="Bug Zone"
      summary="Twelve catalogued defects for practising triage, expected-failure annotations and regression guards. This is the only module where a failing assertion is the correct outcome."
      contract={CONTRACT}
    >
      <div className="notice notice-error">
        <h3>Known defects live here and nowhere else</h3>
        <p>
          Clean modules are asserted to be clean. If a test fails outside this catalogue,
          treat it as a regression rather than a lesson.
        </p>
      </div>

      <div className="stat-row">
        {SEVERITIES.map((severity) => (
          <div className="stat" key={severity}>
            <span className="stat-value mono" data-testid={`bug-count-${severity}`}>
              {grouped[severity].length}
            </span>
            <span className="stat-label">{SEVERITY_LABEL[severity]} severity</span>
          </div>
        ))}
        <div className="stat">
          <span className="stat-value mono" data-testid="bug-count-total">
            {DEFECTS.length}
          </span>
          <span className="stat-label">Total defects</span>
        </div>
      </div>

      <section className="section" aria-labelledby="demo-defect-heading">
        <div className="section-head">
          <h2 id="demo-defect-heading">Demo defect</h2>
          <span className="section-note">QA-002, deliberately wrong</span>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h2>Order total</h2>
            <span className="badge badge-planned">Known bug</span>
          </div>
          <dl className="kv">
            <dt>Unit price</dt>
            <dd className="mono">$100.00</dd>
            <dt>Quantity</dt>
            <dd className="mono">2</dd>
            <dt>Discount</dt>
            <dd className="mono">$20.00</dd>
            <dt>Total shown</dt>
            <dd className="mono" data-testid="bug-total">
              $190.00
            </dd>
            <dt>Correct total</dt>
            <dd className="mono">$180.00</dd>
          </dl>
          <p className="small muted">
            The defect is the missing discount. A test can assert the correct total
            with <code>test.fail()</code>: the annotation keeps the suite green while the
            defect exists, and the assertion starts passing the day it is fixed.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="catalogue-heading">
        <div className="section-head">
          <h2 id="catalogue-heading">Defect catalogue</h2>
          <span className="section-note">Ids match the rendered cards</span>
        </div>

        {SEVERITIES.map((severity) => (
          <div key={severity} className="bug-group">
            <h3 className="mini-heading">{SEVERITY_LABEL[severity]} severity</h3>
            <ul className="bug-list" data-testid={`bug-group-${severity}`}>
              {grouped[severity].map((defect) => (
                <li
                  className="bug-card"
                  key={defect.id}
                  data-testid={`bug-${defect.id}`}
                  data-defect-id={defect.id}
                  data-severity={defect.severity}
                >
                  <div className="bug-head">
                    <span className="mono small" data-testid={`bug-id-${defect.id}`}>
                      {defect.id}
                    </span>
                    <span className={`badge badge-${severity}`}>{SEVERITY_LABEL[severity]}</span>
                    <span className="tag">{defect.area}</span>
                  </div>
                  <h4>{defect.title}</h4>
                  <p className="small muted">{defect.summary}</p>
                  <p className="small">
                    <strong>Expected:</strong> {defect.expected}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="section" aria-labelledby="triage-heading">
        <div className="section-head">
          <h2 id="triage-heading">Annotating a known bug</h2>
          <span className="section-note">Playwright example</span>
        </div>
        <pre tabIndex={0} className="code-block tall">
          <code>{`test('known defect: total ignores the discount', async ({ page }) => {
  test.fail() // passes while the defect exists; fails when it is fixed

  await page.goto('modules/bug-zone')
  await expect(page.getByTestId('bug-total')).toHaveText('$180.00')
})`}</code>
        </pre>
        <p className="small muted">
          Keep the correct expectation in the test. An annotation that asserts the buggy
          value would pass forever and stop guarding the fix.
        </p>
      </section>
    </ModulePage>
  )
}
