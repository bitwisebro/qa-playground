import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { readData, writeData } from '../../core/storage'
import { FORMS_CHALLENGES } from './challenges'
import {
  EMPTY_VALUES,
  LIMITS,
  SUBJECTS,
  firstErrorField,
  subjectLabel,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from './validation'

const STORAGE_KEY = 'forms-submissions'
const MAX_SUBMISSIONS = 5

interface Submission {
  id: number
  name: string
  email: string
  gender: string
  subject: string
  message: string
}

function isSubmission(value: unknown): value is Submission {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.id === 'number' &&
    typeof record.name === 'string' &&
    typeof record.email === 'string' &&
    typeof record.subject === 'string' &&
    typeof record.message === 'string'
  )
}

function readSubmissions(): Submission[] {
  const stored = readData<unknown>(STORAGE_KEY, [])
  if (!Array.isArray(stored)) return []
  return stored.filter(isSubmission).slice(0, MAX_SUBMISSIONS)
}

function errorId(field: ContactField): string {
  return `error-${field}`
}

function describedBy(
  field: ContactField,
  errors: ContactErrors,
  extras: string[] = [],
): string | undefined {
  const ids = [...extras]
  if (errors[field] !== undefined) ids.push(errorId(field))
  return ids.length > 0 ? ids.join(' ') : undefined
}

export function FormsLab() {
  const [values, setValues] = useState<ContactValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [attempted, setAttempted] = useState(false)
  const [success, setSuccess] = useState<Submission | null>(null)
  const [submissions, setSubmissions] = useState<Submission[]>(readSubmissions)
  const successRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (success !== null) {
      successRef.current?.focus()
    }
  }, [success])

  function patch(partial: Partial<ContactValues>) {
    const next = { ...values, ...partial }
    setValues(next)
    if (attempted) {
      setErrors(validateContact(next))
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateContact(values)
    setAttempted(true)
    setErrors(nextErrors)

    const firstInvalid = firstErrorField(nextErrors)
    if (firstInvalid !== undefined) {
      setSuccess(null)
      document.getElementById(firstInvalid)?.focus()
      return
    }

    const nextId = submissions.reduce((highest, entry) => Math.max(highest, entry.id), 0) + 1
    const submission: Submission = {
      id: nextId,
      name: values.name.trim(),
      email: values.email.trim(),
      gender: values.gender === '' ? 'Not stated' : values.gender,
      subject: values.subject,
      message: values.message.trim(),
    }

    const nextSubmissions = [submission, ...submissions].slice(0, MAX_SUBMISSIONS)
    writeData(STORAGE_KEY, nextSubmissions)
    setSubmissions(nextSubmissions)
    setValues(EMPTY_VALUES)
    setErrors({})
    setAttempted(false)
    setSuccess(submission)
  }

  function handleClear() {
    setValues(EMPTY_VALUES)
    setErrors({})
    setAttempted(false)
    setSuccess(null)
  }

  const messageOver = values.message.length > LIMITS.messageMax

  return (
    <>
      <p className="small">
        <Link to="/">All modules</Link>
      </p>

      <div className="module-head">
        <h1>Forms Lab</h1>
        <span className="badge badge-ready">Ready</span>
      </div>
      <p className="module-intro">
        A contact form with client-side validation. Errors are rendered by the app,
        never by the browser, so the messages are stable and assertable. Submissions
        are capped at five and stored in this browser.
      </p>

      <div className="form-layout">
        <div>
          {success !== null && (
            <div
              className="notice notice-success"
              role="status"
              tabIndex={-1}
              ref={successRef}
              data-testid="form-success"
            >
              <h3>Message received</h3>
              <p>
                Submission {success.id}. The form has been cleared and the message is
                stored below.
              </p>
              <dl className="kv">
                <dt>Name</dt>
                <dd data-testid="success-name">{success.name}</dd>
                <dt>Email</dt>
                <dd data-testid="success-email">{success.email}</dd>
                <dt>Gender</dt>
                <dd data-testid="success-gender">{success.gender}</dd>
                <dt>Subject</dt>
                <dd data-testid="success-subject">{subjectLabel(success.subject)}</dd>
                <dt>Message</dt>
                <dd data-testid="success-message">{success.message}</dd>
              </dl>
            </div>
          )}

          <form
            className="form"
            noValidate
            onSubmit={handleSubmit}
            data-testid="contact-form"
            aria-label="Contact form"
          >
            <div className="field">
              <label className="field-label" htmlFor="name">
                Name <span className="req" aria-hidden="true">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                data-testid="field-name"
                value={values.name}
                onChange={(event) => patch({ name: event.target.value })}
                aria-invalid={errors.name !== undefined ? true : undefined}
                aria-describedby={describedBy('name', errors)}
              />
              {errors.name !== undefined && (
                <p className="field-error" id={errorId('name')} data-testid="error-name">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="email">
                Email <span className="req" aria-hidden="true">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                data-testid="field-email"
                value={values.email}
                onChange={(event) => patch({ email: event.target.value })}
                aria-invalid={errors.email !== undefined ? true : undefined}
                aria-describedby={describedBy('email', errors)}
              />
              {errors.email !== undefined && (
                <p className="field-error" id={errorId('email')} data-testid="error-email">
                  {errors.email}
                </p>
              )}
            </div>

            <fieldset className="field fieldset">
              <legend className="field-label">
                Gender <span className="muted small">(optional)</span>
              </legend>
              <div className="radio-group">
                {[
                  { value: 'female', label: 'Female' },
                  { value: 'male', label: 'Male' },
                  { value: 'other', label: 'Other' },
                ].map((option) => (
                  <label className="choice" key={option.value}>
                    <input
                      type="radio"
                      name="gender"
                      value={option.value}
                      data-testid={`field-gender-${option.value}`}
                      checked={values.gender === option.value}
                      onChange={() => patch({ gender: option.value })}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="field">
              <label className="field-label" htmlFor="subject">
                Subject
              </label>
              <select
                id="subject"
                name="subject"
                data-testid="field-subject"
                value={values.subject}
                onChange={(event) => patch({ subject: event.target.value })}
              >
                {SUBJECTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="message">
                Message <span className="req" aria-hidden="true">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                required
                data-testid="field-message"
                value={values.message}
                onChange={(event) => patch({ message: event.target.value })}
                aria-invalid={errors.message !== undefined ? true : undefined}
                aria-describedby={describedBy('message', errors, [
                  'message-hint',
                  'message-count',
                ])}
              />
              <p className="field-hint" id="message-hint">
                {LIMITS.messageMin} to {LIMITS.messageMax} characters. Whitespace is
                trimmed before the length is checked.
              </p>
              <span
                className="counter"
                id="message-count"
                data-testid="message-count"
                data-over={messageOver ? 'true' : 'false'}
              >
                {values.message.length} / {LIMITS.messageMax}
              </span>
              {errors.message !== undefined && (
                <p className="field-error" id={errorId('message')} data-testid="error-message">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="field">
              <div className="terms">
                <input
                  id="acceptTerms"
                  name="acceptTerms"
                  type="checkbox"
                  required
                  data-testid="field-terms"
                  checked={values.acceptTerms}
                  onChange={(event) => patch({ acceptTerms: event.target.checked })}
                  aria-invalid={errors.acceptTerms !== undefined ? true : undefined}
                  aria-describedby={describedBy('acceptTerms', errors)}
                />
                <label htmlFor="acceptTerms">I accept the terms and conditions.</label>
              </div>
              {errors.acceptTerms !== undefined && (
                <p
                  className="field-error"
                  id={errorId('acceptTerms')}
                  data-testid="error-acceptTerms"
                >
                  {errors.acceptTerms}
                </p>
              )}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" data-testid="form-submit">
                Submit
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClear}
                data-testid="form-reset"
              >
                Clear form
              </button>
            </div>
          </form>
        </div>

        <aside>
          <section className="panel" aria-labelledby="recent-heading">
            <div className="panel-head">
              <h2 id="recent-heading">Recent submissions</h2>
              <span className="mono small muted" data-testid="submission-count">
                {submissions.length} of {MAX_SUBMISSIONS}
              </span>
            </div>

            {submissions.length === 0 ? (
              <p className="empty-state" data-testid="submissions-empty">
                Nothing stored yet. A successful submit writes to localStorage.
              </p>
            ) : (
              <ul className="submission-list" data-testid="submission-list">
                {submissions.map((entry) => (
                  <li
                    className="submission-item"
                    key={entry.id}
                    data-testid="submission-item"
                    data-submission-id={entry.id}
                  >
                    <div className="submission-head">
                      <span className="submission-name">{entry.name}</span>
                      <span className="tag">{subjectLabel(entry.subject)}</span>
                    </div>
                    <p className="submission-body">{entry.message}</p>
                    <p className="submission-meta">
                      id {entry.id} · {entry.email} · {entry.gender}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <div className="panel-foot">
              <span className="small muted">
                Newest first. Reset playground data empties this list.
              </span>
            </div>
          </section>
        </aside>
      </div>

      <section className="section" aria-labelledby="contract-heading">
        <div className="section-head">
          <h2 id="contract-heading">Assertion contract</h2>
          <span className="section-note">Exact behaviour, exact strings</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <caption className="visually-hidden">
              Validation rules and the exact error messages the form renders
            </caption>
            <thead>
              <tr>
                <th scope="col">Field</th>
                <th scope="col">Rule</th>
                <th scope="col">Error message</th>
                <th scope="col">Error test id</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Name</td>
                <td>Required, 2 to 40 characters after trimming</td>
                <td>Enter your name. / Name must be at least 2 characters.</td>
                <td className="mono">error-name</td>
              </tr>
              <tr>
                <td>Email</td>
                <td>Required, valid address, 120 characters or fewer</td>
                <td>Enter an email address. / Enter a valid email address, such as name@example.com.</td>
                <td className="mono">error-email</td>
              </tr>
              <tr>
                <td>Message</td>
                <td>Required, 10 to 400 characters after trimming</td>
                <td>Enter a message. / Message must be at least 10 characters.</td>
                <td className="mono">error-message</td>
              </tr>
              <tr>
                <td>Terms</td>
                <td>Must be checked</td>
                <td>Accept the terms to submit the form.</td>
                <td className="mono">error-acceptTerms</td>
              </tr>
              <tr>
                <td>All fields</td>
                <td>Errors clear on the next valid edit after a failed submit</td>
                <td>Rendered by the app, never by the browser (noValidate)</td>
                <td className="mono">aria-invalid</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" aria-labelledby="challenges-heading">
        <div className="section-head">
          <h2 id="challenges-heading">Practice challenges</h2>
          <span className="section-note">{FORMS_CHALLENGES.length} tasks, hints included</span>
        </div>
        <ul className="challenge-list">
          {FORMS_CHALLENGES.map((challenge) => (
            <li key={challenge.id}>
              <details className="challenge" data-testid={`challenge-${challenge.id}`}>
                <summary>
                  <span className="tag">{challenge.skill}</span>
                  <span className="difficulty">{challenge.difficulty}</span>
                  <span className="challenge-title">{challenge.title}</span>
                </summary>
                <div className="challenge-body">
                  <p>{challenge.hint}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
