import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useReset } from './ResetProvider'
import { useTheme } from './theme'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', end: true },
  { to: '/modules/forms', label: 'Forms Lab', end: false },
  { to: '/challenges', label: 'Challenges', end: false },
  { to: '/about', label: 'About', end: false },
]

export function Layout() {
  const { resetKey, reset } = useReset()
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const [resetStatus, setResetStatus] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 })
  }, [location.pathname])

  function handleReset() {
    const cleared = reset()
    setResetStatus(
      cleared.length === 0
        ? 'Nothing stored to clear'
        : `Cleared ${cleared.length} stored ${cleared.length === 1 ? 'key' : 'keys'}`,
    )
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <div className="wrap header-inner">
          <Link className="wordmark" to="/" data-testid="wordmark">
            <span className="wordmark-mark" aria-hidden="true">
              QA
            </span>
            <span>Playground</span>
          </Link>

          <nav className="site-nav" aria-label="Primary">
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} className="nav-link">
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-tools">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
              data-testid="theme-toggle"
            >
              Dark theme
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="site-main">
        <div className="wrap" key={resetKey}>
          <Outlet />
        </div>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <p>
            QA Playground. A static site for practising test automation. Everything
            you submit stays in this browser.
          </p>
          <div className="footer-actions">
            <a href="https://github.com/bitwisebro/qa-playground">Source</a>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={handleReset}
              data-testid="reset-playground"
            >
              Reset playground data
            </button>
            <span
              className="reset-status"
              role="status"
              aria-live="polite"
              data-testid="reset-status"
            >
              {resetStatus}
            </span>
          </div>
        </div>
      </footer>
    </>
  )
}
