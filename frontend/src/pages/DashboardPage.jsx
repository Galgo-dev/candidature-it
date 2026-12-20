import { Link } from 'react-router-dom'
import { getApplicationsToFollowUp } from '../api/applications.js'
import { getStats } from '../api/stats.js'
import Fetched from '../components/Fetched.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { STATUSES, formatDate } from '../labels.js'

export default function DashboardPage() {
  const stats = useFetch(getStats)
  const followUp = useFetch(getApplicationsToFollowUp)

  return (
    <>
      <h1>Tableau de bord</h1>
      <Fetched state={stats}>
        {({ byStatus, responseRate, topStack }) => {
          const max = Math.max(1, ...topStack.map((t) => t.count))
          return (
            <>
              <section aria-labelledby="by-status">
                <h2 id="by-status">Candidatures par statut</h2>
                <ul className="counters">
                  {Object.entries(STATUSES).map(([status, label]) => (
                    <li key={status}>
                      <strong>{byStatus[status] ?? 0}</strong> {label}
                    </li>
                  ))}
                  <li>
                    {/* Le contrat définit le taux comme un rapport entre 0 et 1. */}
                    <strong>{Math.round(responseRate * 100)} %</strong> Taux de réponse
                  </li>
                </ul>
              </section>
              <section aria-labelledby="top-stack">
                <h2 id="top-stack">Technologies les plus demandées</h2>
                {topStack.length === 0 ? (
                  <p>Aucune technologie pour le moment.</p>
                ) : (
                  <ol className="bars">
                    {topStack.map((t) => (
                      <li key={t.name}>
                        <span>{t.name}</span>
                        <span className="bar" style={{ width: `${(t.count / max) * 100}%` }} />
                        <span>{t.count}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </>
          )
        }}
      </Fetched>
      <section aria-labelledby="follow-up">
        <h2 id="follow-up">À relancer</h2>
        <Fetched state={followUp}>
          {(items) =>
            items.length === 0 ? (
              <p>Aucune relance en attente.</p>
            ) : (
              <ul>
                {items.map((a) => (
                  <li key={a.id}>
                    <Link to={`/applications/${a.id}`}>{a.title}</Link>
                    {a.company && ` — ${a.company.name}`} · relance prévue le{' '}
                    {formatDate(a.next_action_at)}
                  </li>
                ))}
              </ul>
            )
          }
        </Fetched>
      </section>
    </>
  )
}
