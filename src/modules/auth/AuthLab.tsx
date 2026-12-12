import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ModulePage, type ContractRow } from '../../components/ModulePage'
import { useStoredState } from '../../core/useStoredState'
import {
  ATTEMPTS_KEY,
  EMAIL_PATTERN,
  MAX_ATTEMPTS,
  SESSION_KEY,
  USERS_KEY,
  findUser,
  normaliseEmail,
  type User,
} from './authData'

type Mode = 'signin' | 'register'

interface SignInErrors {
  email?: string
  password?: string
  form?: string
}

interface RegisterErrors {
  name?: string
  email?: string
  password?: string
}

const CONTRACT: ContractRow[] = [
  {
    subject: 'Sign in',
    rule: 'Demo accounts are printed on the page; passwords are case sensitive',
    expected: 'admin@example.com / admin123, member@example.com / member123',
  },
  {
    subject: 'Required fields',
    rule: 'Email and password are both required',
    expected: 'Enter your email address. / Enter your password.',
  },
  {
    subject: 'Wrong credentials',
    rule: 'One generic message, never revealing whether the email exists',
    expected: 'Email or password is incorrect.',
  },
  {
    subject: 'Lockout',
    rule: `The third failed attempt locks that email until the playground is reset`,
    expected: 'Too many failed attempts. Reset the playground to unlock this email.',
  },
  {
    subject: 'Registration',
    rule: 'Name, email and a password of at least 8 characters; email is unique',
    expected: 'An account with that email already exists.',
  },
  {
    subject: 'Session',
    rule: 'Signing in stores the session in this browser; a reload keeps it',
    expected: 'qap:data:auth-session holds the signed in email.',
  },
  {
    subject: 'Account route',
    rule: 'Direct visits while signed out show a guard, not the account',
    expected: 'You must sign in to view your account.',
  },
]

export function AuthLab() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('signin')
  const [registered, setRegistered] = useStoredState<User[]>(USERS_KEY, () => [])
  const [session, setSession] = useStoredState<string | null>(SESSION_KEY, () => null)
  const [attempts, setAttempts] = useStoredState<Record<string, number>>(
    ATTEMPTS_KEY,
    () => ({}),
  )

  const [signIn, setSignIn] = useState({ email: '', password: '' })
  const [signInErrors, setSignInErrors] = useState<SignInErrors>({})
  const [signInAttempted, setSignInAttempted] = useState(false)
  const [locked, setLocked] = useState<string | null>(null)

  const [register, setRegister] = useState({ name: '', email: '', password: '' })
  const [registerErrors, setRegisterErrors] = useState<RegisterErrors>({})
  const [registerAttempted, setRegisterAttempted] = useState(false)
  const [notice, setNotice] = useState('')

  function validateSignIn(values: { email: string; password: string }): SignInErrors {
    const errors: SignInErrors = {}
    if (values.email.trim().length === 0) {
      errors.email = 'Enter your email address.'
    }
    if (values.password.length === 0) {
      errors.password = 'Enter your password.'
    }
    return errors
  }

  function validateRegister(values: {
    name: string
    email: string
    password: string
  }): RegisterErrors {
    const errors: RegisterErrors = {}
    if (values.name.trim().length === 0) {
      errors.name = 'Enter your name.'
    }

    const email = values.email.trim()
    if (email.length === 0) {
      errors.email = 'Enter your email address.'
    } else if (!EMAIL_PATTERN.test(email)) {
      errors.email = 'Enter a valid email address, such as name@example.com.'
    } else if (findUser(registered, email) !== undefined) {
      errors.email = 'An account with that email already exists.'
    }

    if (values.password.length === 0) {
      errors.password = 'Enter your password.'
    } else if (values.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.'
    }

    return errors
  }

  function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = validateSignIn(signIn)
    setSignInAttempted(true)
    setNotice('')

    const emailKey = normaliseEmail(signIn.email)
    if (errors.email === undefined && emailKey.length > 0) {
      if ((attempts[emailKey] ?? 0) >= MAX_ATTEMPTS) {
        setLocked(emailKey)
        setSignInErrors({ ...errors, form: 'Too many failed attempts. Reset the playground to unlock this email.' })
        return
      }
    }

    if (Object.keys(errors).length > 0) {
      setSignInErrors(errors)
      return
    }

    const user = findUser(registered, signIn.email)
    if (user === undefined || user.password !== signIn.password) {
      const nextCount = (attempts[emailKey] ?? 0) + 1
      setAttempts({ ...attempts, [emailKey]: nextCount })
      if (nextCount >= MAX_ATTEMPTS) {
        setLocked(emailKey)
        setSignInErrors({
          form: 'Too many failed attempts. Reset the playground to unlock this email.',
        })
      } else {
        setSignInErrors({ form: 'Email or password is incorrect.' })
      }
      return
    }

    const nextAttempts = { ...attempts }
    delete nextAttempts[emailKey]
    setAttempts(nextAttempts)
    setSession(normaliseEmail(user.email))
    setSignInErrors({})
    setSignInAttempted(false)
    setSignIn({ email: '', password: '' })
    navigate('/modules/auth/account')
  }

  function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors = validateRegister(register)
    setRegisterAttempted(true)

    if (Object.keys(errors).length > 0) {
      setRegisterErrors(errors)
      return
    }

    const user: User = {
      name: register.name.trim(),
      email: normaliseEmail(register.email),
      password: register.password,
      role: 'member',
    }
    setRegistered([...registered, user])
    setSession(user.email)
    setRegister({ name: '', email: '', password: '' })
    setRegisterErrors({})
    setRegisterAttempted(false)
    setNotice('')
    navigate('/modules/auth/account')
  }

  const signedInUser = session === null ? undefined : findUser(registered, session)

  return (
    <ModulePage
      slug="auth"
      title="Auth and Session"
      summary="Register and sign in against local storage. Failed attempts are counted per email, the account route is guarded, and the session survives a reload. There is no server, so nothing here is real authentication."
      contract={CONTRACT}
    >
      {signedInUser !== undefined && (
        <div className="notice notice-success" data-testid="auth-signed-in">
          <h3>Signed in as {signedInUser.name}</h3>
          <p>
            <Link to="/modules/auth/account">Open your account</Link> or use the form
            below after signing out.
          </p>
        </div>
      )}

      {locked !== null && (
        <div className="notice notice-error" role="alert" data-testid="auth-lockout">
          Too many failed attempts for <strong>{locked}</strong>. Reset the playground to
          unlock this email.
        </div>
      )}

      {notice !== '' && (
        <div className="notice notice-info" role="status" data-testid="auth-notice">
          {notice}
        </div>
      )}

      <div className="auth-layout">
        <section className="panel" aria-labelledby="auth-heading">
          <div className="panel-head">
            <h2 id="auth-heading">{mode === 'signin' ? 'Sign in' : 'Create account'}</h2>
          </div>

          <div className="segmented" role="group" aria-label="Account action">
            <button
              type="button"
              className={`btn ${mode === 'signin' ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={mode === 'signin'}
              onClick={() => {
                setMode('signin')
                setNotice('')
              }}
              data-testid="auth-mode-signin"
            >
              Sign in
            </button>
            <button
              type="button"
              className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={mode === 'register'}
              onClick={() => {
                setMode('register')
                setNotice('')
              }}
              data-testid="auth-mode-register"
            >
              Create account
            </button>
          </div>

          {mode === 'signin' ? (
            <form className="form auth-form" noValidate onSubmit={handleSignIn}>
              <div className="field">
                <label className="field-label" htmlFor="signin-email">
                  Email
                </label>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  data-testid="signin-email"
                  value={signIn.email}
                  onChange={(event) => {
                    const next = { ...signIn, email: event.target.value }
                    setSignIn(next)
                    if (signInAttempted) {
                      setSignInErrors(validateSignIn(next))
                    }
                  }}
                  aria-invalid={signInErrors.email !== undefined ? true : undefined}
                  aria-describedby={signInErrors.email !== undefined ? 'signin-error-email' : undefined}
                />
                {signInErrors.email !== undefined && (
                  <p className="field-error" id="signin-error-email" data-testid="signin-error-email">
                    {signInErrors.email}
                  </p>
                )}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="signin-password">
                  Password
                </label>
                <input
                  id="signin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  data-testid="signin-password"
                  value={signIn.password}
                  onChange={(event) => {
                    const next = { ...signIn, password: event.target.value }
                    setSignIn(next)
                    if (signInAttempted) {
                      setSignInErrors(validateSignIn(next))
                    }
                  }}
                  aria-invalid={signInErrors.password !== undefined ? true : undefined}
                  aria-describedby={
                    signInErrors.password !== undefined ? 'signin-error-password' : undefined
                  }
                />
                {signInErrors.password !== undefined && (
                  <p
                    className="field-error"
                    id="signin-error-password"
                    data-testid="signin-error-password"
                  >
                    {signInErrors.password}
                  </p>
                )}
              </div>

              {signInErrors.form !== undefined && (
                <p className="field-error" role="alert" data-testid="signin-error">
                  {signInErrors.form}
                </p>
              )}

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  data-testid="signin-submit"
                >
                  Sign in
                </button>
              </div>
            </form>
          ) : (
            <form className="form auth-form" noValidate onSubmit={handleRegister}>
              <div className="field">
                <label className="field-label" htmlFor="register-name">
                  Name
                </label>
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  data-testid="register-name"
                  value={register.name}
                  onChange={(event) => {
                    const next = { ...register, name: event.target.value }
                    setRegister(next)
                    if (registerAttempted) {
                      setRegisterErrors(validateRegister(next))
                    }
                  }}
                  aria-invalid={registerErrors.name !== undefined ? true : undefined}
                  aria-describedby={
                    registerErrors.name !== undefined ? 'register-error-name' : undefined
                  }
                />
                {registerErrors.name !== undefined && (
                  <p
                    className="field-error"
                    id="register-error-name"
                    data-testid="register-error-name"
                  >
                    {registerErrors.name}
                  </p>
                )}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="register-email">
                  Email
                </label>
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  data-testid="register-email"
                  value={register.email}
                  onChange={(event) => {
                    const next = { ...register, email: event.target.value }
                    setRegister(next)
                    if (registerAttempted) {
                      setRegisterErrors(validateRegister(next))
                    }
                  }}
                  aria-invalid={registerErrors.email !== undefined ? true : undefined}
                  aria-describedby={
                    registerErrors.email !== undefined ? 'register-error-email' : undefined
                  }
                />
                {registerErrors.email !== undefined && (
                  <p
                    className="field-error"
                    id="register-error-email"
                    data-testid="register-error-email"
                  >
                    {registerErrors.email}
                  </p>
                )}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="register-password">
                  Password
                </label>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  data-testid="register-password"
                  value={register.password}
                  onChange={(event) => {
                    const next = { ...register, password: event.target.value }
                    setRegister(next)
                    if (registerAttempted) {
                      setRegisterErrors(validateRegister(next))
                    }
                  }}
                  aria-invalid={registerErrors.password !== undefined ? true : undefined}
                  aria-describedby={
                    registerErrors.password !== undefined
                      ? 'register-error-password'
                      : undefined
                  }
                />
                <p className="field-hint">At least 8 characters.</p>
                {registerErrors.password !== undefined && (
                  <p
                    className="field-error"
                    id="register-error-password"
                    data-testid="register-error-password"
                  >
                    {registerErrors.password}
                  </p>
                )}
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  data-testid="register-submit"
                >
                  Create account
                </button>
              </div>
            </form>
          )}
        </section>

        <aside>
          <div className="panel">
            <div className="panel-head">
              <h2>Demo accounts</h2>
            </div>
            <table className="data-table" data-testid="demo-credentials">
              <caption className="visually-hidden">Demo sign in credentials</caption>
              <thead>
                <tr>
                  <th scope="col">Role</th>
                  <th scope="col">Email</th>
                  <th scope="col">Password</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Admin</td>
                  <td>admin@example.com</td>
                  <td>admin123</td>
                </tr>
                <tr>
                  <td>Member</td>
                  <td>member@example.com</td>
                  <td>member123</td>
                </tr>
              </tbody>
            </table>
            <div className="panel-foot">
              <span className="small muted">
                Three failed attempts lock that email. Reset the playground to unlock it.
              </span>
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <h2>State keys</h2>
            </div>
            <ul className="plain-list mono small">
              <li>qap:data:auth-session</li>
              <li>qap:data:auth-users</li>
              <li>qap:data:auth-attempts</li>
            </ul>
          </div>
        </aside>
      </div>
    </ModulePage>
  )
}
