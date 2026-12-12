import { Link } from 'react-router-dom'
import { allChallengeCount, challengesFor } from '../content/challenges'
import { MODULES, TIER_TITLES, type Tier } from '../content/modules'

const TIERS: Tier[] = [1, 2, 3, 4]

export function Challenges() {
  const total = allChallengeCount()

  return (
    <>
      <div className="page-head">
        <span className="eyebrow">Practice challenges</span>
        <h1>Challenge hub</h1>
        <p className="lead">
          Every module publishes the tasks it exists to practise. Hints describe the
          technique, not the answer, because the point is the reasoning behind the
          selector or the assertion.
        </p>
        <p className="small muted">
          {total} tasks across {MODULES.length} modules.
        </p>
      </div>

      {TIERS.map((tier) => {
        const entries = MODULES.filter((entry) => entry.tier === tier)
        return (
          <section className="section" key={tier} aria-labelledby={`tier-${tier}`}>
            <div className="section-head">
              <h2 id={`tier-${tier}`}>{TIER_TITLES[tier]}</h2>
              <span className="section-note">{entries.length} modules</span>
            </div>

            {entries.map((entry) => {
              const challenges = challengesFor(entry.slug)
              return (
                <details
                  className="challenge challenge-module"
                  key={entry.slug}
                  data-testid={`challenge-module-${entry.slug}`}
                >
                  <summary>
                    <span className="challenge-title">{entry.title}</span>
                    <span className="tier-label">
                      {challenges.length} {challenges.length === 1 ? 'task' : 'tasks'}
                    </span>
                  </summary>
                  <div className="challenge-body">
                    <p className="challenge-open">
                      <Link to={entry.path} className="challenge-module-link">
                        Open module
                      </Link>
                    </p>
                    <ul className="challenge-plain">
                      {challenges.map((challenge) => (
                        <li key={challenge.id}>
                          <span className="tag">{challenge.skill}</span>{' '}
                          <span className="difficulty">{challenge.difficulty}</span>{' '}
                          {challenge.title}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              )
            })}
          </section>
        )
      })}
    </>
  )
}
