import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteApplication, getApplication } from '../api/applications.js'
import { apiError } from '../api/client.js'
import { createStep, deleteStep, updateStep } from '../api/steps.js'
import { StatusBadge } from '../components/Brand.jsx'
import Fetched from '../components/Fetched.jsx'
import StepForm from '../components/StepForm.jsx'
import { useFetch } from '../hooks/useFetch.js'
import {
  COMPANY_TYPES,
  CONTRACTS,
  OUTCOMES,
  REMOTES,
  SOURCES,
  STATUSES,
  STEP_TYPES,
  formatDate,
} from '../labels.js'

export default function ApplicationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const state = useFetch((signal) => getApplication(id, signal), id)
  const [editing, setEditing] = useState(null) // id de l'étape en cours d'édition
  const [actionError, setActionError] = useState(null)

  // Suppressions : pas de formulaire, donc l'erreur s'affiche en haut de page.
  const run = async (action) => {
    setActionError(null)
    try {
      await action()
    } catch (err) {
      setActionError(apiError(err).message)
    }
  }
  const removeApplication = () => {
    if (!window.confirm('Supprimer cette candidature et ses étapes ?')) return
    run(async () => {
      await deleteApplication(id)
      navigate('/applications')
    })
  }
  const removeStep = (stepId) => {
    if (!window.confirm('Supprimer cette étape ?')) return
    run(async () => {
      await deleteStep(stepId)
      state.reload()
    })
  }

  return (
    <Fetched state={state}>
      {(a) => (
        <>
          <div className="page-head">
            <div>
              <h1>{a.title}</h1>
              <p>
                {a.company?.name}, {COMPANY_TYPES[a.company?.type]?.toLowerCase()}
              </p>
            </div>
            <div className="actions">
              <Link className="button" to={`/applications/${a.id}/edit`}>
                Modifier
              </Link>
              <button type="button" className="danger" onClick={removeApplication}>
                Supprimer
              </button>
            </div>
          </div>
          {actionError && (
            <p role="alert" className="error">
              {actionError}
            </p>
          )}
          <dl className="panel facts">
            <div>
              <dt>Statut</dt>
              <dd>
                <StatusBadge status={a.status}>{STATUSES[a.status]}</StatusBadge>
              </dd>
            </div>
            <div>
              <dt>Contrat</dt>
              <dd>{CONTRACTS[a.contract]}</dd>
            </div>
            <div>
              <dt>Télétravail</dt>
              <dd>{REMOTES[a.remote] ?? '—'}</dd>
            </div>
            <div>
              <dt>Salaire (k€ brut annuel)</dt>
              <dd>
                {a.salary_min ?? '—'} à {a.salary_max ?? '—'}
              </dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{SOURCES[a.source]}</dd>
            </div>
            <div>
              <dt>Candidature envoyée le</dt>
              <dd>{formatDate(a.applied_at)}</dd>
            </div>
            <div>
              <dt>Relance prévue le</dt>
              <dd>{formatDate(a.next_action_at)}</dd>
            </div>
            <div className="wide">
              <dt>Stack</dt>
              <dd>
                {a.stack.length === 0 ? (
                  '—'
                ) : (
                  <ul className="tags">
                    {a.stack.map((tag) => (
                      <li key={tag} className="tag">
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
              </dd>
            </div>
            <div className="wide">
              <dt>Offre</dt>
              <dd>
                {a.job_url ? (
                  <a href={a.job_url} target="_blank" rel="noreferrer">
                    {a.job_url}
                  </a>
                ) : (
                  '—'
                )}
              </dd>
            </div>
            <div className="wide">
              <dt>Notes</dt>
              <dd className="notes">{a.notes || '—'}</dd>
            </div>
          </dl>

          <h2>Étapes d'entretien</h2>
          {a.steps.length === 0 && <p className="muted">Aucune étape pour le moment.</p>}
          <ol className="timeline">
            {a.steps.map((step) => (
              <li key={step.id} data-outcome={step.outcome}>
                {editing === step.id ? (
                  <StepForm
                    step={step}
                    onCancel={() => setEditing(null)}
                    onSubmit={async (body) => {
                      await updateStep(step.id, body)
                      setEditing(null)
                      state.reload()
                    }}
                  />
                ) : (
                  <>
                    <strong>{STEP_TYPES[step.type]}</strong>
                    <p className="muted">
                      {OUTCOMES[step.outcome]},{' '}
                      {step.scheduled_at
                        ? new Date(step.scheduled_at).toLocaleString('fr-FR', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })
                        : 'date non fixée'}
                    </p>
                    {step.notes && <p className="notes">{step.notes}</p>}
                    <div className="actions">
                      <button type="button" className="small" onClick={() => setEditing(step.id)}>
                        Modifier
                      </button>
                      <button
                        type="button"
                        className="small danger"
                        onClick={() => removeStep(step.id)}
                      >
                        Supprimer
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ol>
          <h3>Ajouter une étape</h3>
          <StepForm
            onSubmit={async (body) => {
              await createStep(a.id, body)
              state.reload()
            }}
          />
        </>
      )}
    </Fetched>
  )
}
