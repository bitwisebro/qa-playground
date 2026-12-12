import { Link, useNavigate } from 'react-router-dom'
import { useStoredState } from '../../core/useStoredState'
import { SESSION_KEY, USERS_KEY, findUser, roleLabel, type User } from './authData'

export function AccountPage() {
  const navigate = useNavigate()
  const [registered] = useStoredState<User[]>(USERS_KEY, () => [])
  const [session, setSession] = useStoredState<string | null>(SESSION_KEY, () => null)

  const user = session === null ? undefined : findUser(registered, session)

  if (user === undefined) {
    return (
      <>
        <p className="small">
          <Link to="/modules/auth">Back to Auth and Session</Link>
        </p>
        <div className="module-head">
          <h1>Your account</h1>
        </div>
        <div className="notice notice-error" role="alert" data-testid="auth-guard">
          <h3>You must sign in to view your account.</h3>
          <p>
            This route is guarded. <Link to="/modules/auth">Sign in</Link> and try again.
          </p>
        </div>
      </>
    )
  }

  function handleSignOut() {
    setSession(null)
    navigate('/modules/auth')
  }

  return (
    <>
      <p className="small">
        <Link to="/modules/auth">Back to Auth and Session</Link>
      </p>

      <div className="module-head">
        <h1>Your account</h1>
        <span className="badge badge-ready">Protected route</span>
      </div>

      <section className="panel account-panel" data-testid="auth-account">
        <div className="panel-head">
          <h2 data-testid="auth-welcome">Welcome, {user.name}</h2>
          <span className="badge badge-planned" data-testid="auth-role">
            {roleLabel(user.role)}
          </span>
        </div>

        <dl className="kv">
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Role</dt>
          <dd>{roleLabel(user.role)}</dd>
          <dt>Session key</dt>
          <dd className="mono">qap:data:auth-session</dd>
        </dl>

        <div className="panel-foot">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleSignOut}
            data-testid="auth-signout"
          >
            Sign out
          </button>
          <span className="small muted">
            Signing out clears the session but not the registered account.
          </span>
        </div>
      </section>
    </>
  )
}
