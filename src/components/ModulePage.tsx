import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChallengeSection } from './ChallengeSection'

export interface ContractRow {
  subject: string
  rule: string
  expected: string
}

interface ModulePageProps {
  slug: string
  title: string
  summary: ReactNode
  contract?: ContractRow[]
  contractNote?: string
  children: ReactNode
  after?: ReactNode
}

/**
 * Shared frame for every module: breadcrumb, heading, assertion contract and the
 * challenge list. Module authors write the exercise, not the boilerplate.
 */
export function ModulePage({
  slug,
  title,
  summary,
  contract,
  contractNote,
  children,
  after,
}: ModulePageProps) {
  return (
    <>
      <p className="small">
        <Link to="/">All modules</Link>
      </p>

      <div className="module-head">
        <h1>{title}</h1>
        <span className="badge badge-ready">Ready</span>
      </div>
      <p className="module-intro">{summary}</p>

      {children}
      {after}

      {contract !== undefined && contract.length > 0 && (
        <section className="section" aria-labelledby={`${slug}-contract`}>
          <div className="section-head">
            <h2 id={`${slug}-contract`}>Assertion contract</h2>
            <span className="section-note">
              {contractNote ?? 'Exact behaviour, exact strings'}
            </span>
          </div>
          <div className="table-wrap">
            <table className="table">
              <caption className="visually-hidden">
                The behaviour {title} guarantees and the strings a test can assert
              </caption>
              <thead>
                <tr>
                  <th scope="col">Subject</th>
                  <th scope="col">Rule</th>
                  <th scope="col">Expected</th>
                </tr>
              </thead>
              <tbody>
                {contract.map((row) => (
                  <tr key={`${row.subject}-${row.rule}`}>
                    <td>{row.subject}</td>
                    <td>{row.rule}</td>
                    <td>{row.expected}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ChallengeSection slug={slug} />
    </>
  )
}
