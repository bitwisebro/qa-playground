import { Link } from 'react-router-dom'

export function About() {
  return (
    <>
      <div className="page-head">
        <span className="eyebrow">About</span>
        <h1>Why this exists</h1>
        <p className="lead">
          A practice site should tell you whether your test is wrong or the app is
          wrong. Most demo sites do not, which is why this one publishes its behaviour
          instead of just rendering forms.
        </p>
      </div>

      <div className="prose">
        <h2>What it is</h2>
        <p>
          A set of UI and API scenarios built for practising automation: locators,
          waits, form validation, tables, frames, drag and drop, network conditions and
          accessibility checks. Each module ships stable <code>data-testid</code>{' '}
          attributes, exact expected messages, and a list of practice challenges.
        </p>
        <p>
          It is a React application built with Vite and published as static files on
          GitHub Pages. There is no backend. Any state a module keeps is written to
          your browser&apos;s <code>localStorage</code> under a <code>qap:</code> prefix
          and cleared by one reset action.
        </p>

        <h2>What it is not</h2>
        <ul>
          <li>Not a production product, and not a security target.</li>
          <li>No accounts, no server, no data leaves your browser.</li>
          <li>
            Deliberate defects are confined to the Bug Zone and listed in the known
            defects catalogue. Everything else is expected to pass.
          </li>
        </ul>

        <h2>Running it</h2>
        <p>
          Clone the repository, run <code>npm install</code> and{' '}
          <code>npm run dev</code>. The reference Playwright suite is in{' '}
          <code>tests/e2e</code> and runs with <code>npm run test:e2e</code> against a
          production build.
        </p>

        <h2>Source and licence</h2>
        <p>
          The code lives at{' '}
          <a href="https://github.com/bitwisebro/qa-playground">
            github.com/bitwisebro/qa-playground
          </a>{' '}
          and is released under the GNU General Public License v3.0. Built by{' '}
          <a href="https://github.com/bitwisebro">bitwisebro</a>.
        </p>
        <p>
          <Link to="/">Back to the module overview</Link>
        </p>
      </div>
    </>
  )
}
