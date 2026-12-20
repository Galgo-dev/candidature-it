import { Link } from 'react-router-dom'
import { getApplicationsToFollowUp } from '../api/applications.js'
import { getStats } from '../api/stats.js'
import { StatusBadge } from '../components/Brand.jsx'
import Fetched from '../components/Fetched.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { STATUSES } from '../labels.js'

// Les étapes du parcours, dans l'ordre ; les deux autres statuts en sont des sorties.
const ROUTE = ['a_postuler', 'postulee', 'entretien', 'offre', 'acceptee']
const EXITS = ['refusee', 'abandonnee']

// « 2026-12-19 » -> retard en jours par rapport à aujourd'hui (dates locales, sans heure).
const daysLate = (date) =>
  Math.round((Date.parse(new Date().toLocaleDateString('sv')) - Date.parse(date)) / 864e5)

export default function DashboardPage() {
  const stats = useFetch(getStats)
  const followUp = useFetch(getApplicationsToFollowUp)

  return (
    <>
      <Fetched state={stats}>
        {({ byStatus, responseRate, topStack }) => {
          const count = (status) => byStatus[status] ?? 0
          const total = Object.keys(STATUSES).reduce((sum, status) => sum + count(status), 0)
          const sent = total - count('a_postuler')
          const max = Math.max(1, ...topStack.map((t) => t.count))
          return (
            <>
              <div className="page-head">
                <div>
                  <h1>Tableau de bord</h1>
                  <p className="muted">
                    {total === 0
                      ? 'Aucune candidature pour le moment.'
                      : // Le contrat définit le taux comme un rapport entre 0 et 1.
                        `${total} candidatures suivies, ${sent} envoyées, ${Math.round(responseRate * 100)} % de réponses.`}
                  </p>
                </div>
                <Link className="button primary" to="/applications/new">
                  Nouvelle candidature
                </Link>
              </div>
              <section className="panel" aria-labelledby="by-status">
                <h2 id="by-status" style={{ marginTop: 0 }}>
                  Candidatures par statut
                </h2>
                <ol className="track">
                  {ROUTE.map((status) => (
                    <li key={status} data-status={status} data-empty={count(status) ? undefined : ''}>
                      <Link to={`/applications?status=${status}`}>
                        <strong>{count(status)}</strong> <span>{STATUSES[status]}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
                <p className="exits">
                  Sorties du parcours
                  {EXITS.map((status) => (
                    <Link key={status} to={`/applications?status=${status}`}>
                      <StatusBadge status={status}>
                        {count(status)} {STATUSES[status].toLowerCase()}
                      </StatusBadge>
                    </Link>
                  ))}
                </p>
              </section>
              <div className="columns">
                <section aria-labelledby="follow-up">
                  <h2 id="follow-up">À relancer</h2>
                  <Fetched state={followUp}>
                    {(items) =>
                      items.length === 0 ? (
                        <p className="muted">Aucune relance en attente.</p>
                      ) : (
                        <ul className="rows">
                          {items.map((a) => {
                            const late = daysLate(a.next_action_at)
                            return (
                              <li key={a.id}>
                                <div>
                                  <Link className="title" to={`/applications/${a.id}`}>
                                    {a.title}
                                  </Link>
                                  <p className="muted">{a.company?.name}</p>
                                </div>
                                <span className="due">
                                  {late <= 0 ? "Aujourd'hui" : `${late} j de retard`}
                                </span>
                              </li>
                            )
                          })}
                        </ul>
                      )
                    }
                  </Fetched>
                </section>
                <section aria-labelledby="top-stack">
                  <h2 id="top-stack">Technologies les plus demandées</h2>
                  {topStack.length === 0 ? (
                    <p className="muted">Aucune technologie pour le moment.</p>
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
              </div>
            </>
          )
        }}
      </Fetched>
    </>
  )
}
