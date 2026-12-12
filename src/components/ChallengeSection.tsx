import { challengesFor } from '../content/challenges'

export function ChallengeSection({ slug }: { slug: string }) {
  const challenges = challengesFor(slug)

  if (challenges.length === 0) return null

  return (
    <section className="section" aria-labelledby={`${slug}-challenges`}>
      <div className="section-head">
        <h2 id={`${slug}-challenges`}>Practice challenges</h2>
        <span className="section-note">{challenges.length} tasks, hints included</span>
      </div>
      <ul className="challenge-list">
        {challenges.map((challenge) => (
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
  )
}
