import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <>
      <div className="page-head">
        <span className="eyebrow">404</span>
        <h1>That page does not exist</h1>
        <p className="lead">
          The address may be mistyped, or the module may not have shipped yet. The
          overview lists what is ready.
        </p>
        <div className="page-actions">
          <Link className="btn btn-primary" to="/" data-testid="not-found-home">
            Module overview
          </Link>
          <Link className="btn btn-secondary" to="/modules/forms">
            Forms Lab
          </Link>
        </div>
      </div>
    </>
  )
}
