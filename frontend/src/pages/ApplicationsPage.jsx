import { Link, useSearchParams } from 'react-router-dom'
import { getApplications } from '../api/applications.js'
import Fetched from '../components/Fetched.jsx'
import Field, { SelectField } from '../components/Field.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { CONTRACTS, STATUSES, formatDate } from '../labels.js'

export default function ApplicationsPage() {
  // Les filtres et la page vivent dans l'URL : pas d'état à synchroniser, et le lien se partage.
  const [params, setParams] = useSearchParams()
  const query = Object.fromEntries(params)
  const state = useFetch((signal) => getApplications(query, signal), params.toString())

  const onFilter = (e) => {
    e.preventDefault()
    const filters = [...new FormData(e.target)].filter(([, value]) => value.trim() !== '')
    setParams(Object.fromEntries(filters)) // repart à la page 1
  }
  const goTo = (page) => setParams({ ...query, page })

  return (
    <>
      <h1>Candidatures</h1>
      <p>
        <Link to="/applications/new">Nouvelle candidature</Link>
      </p>
      <form className="inline" onSubmit={onFilter} aria-label="Filtres" key={params.toString()}>
        <SelectField
          label="Statut"
          name="status"
          options={STATUSES}
          empty="Tous"
          defaultValue={query.status ?? ''}
        />
        <SelectField
          label="Contrat"
          name="contract"
          options={CONTRACTS}
          empty="Tous"
          defaultValue={query.contract ?? ''}
        />
        <Field label="Technologie" name="stack" defaultValue={query.stack ?? ''} />
        <button type="submit">Filtrer</button>
      </form>
      <Fetched state={state}>
        {({ items, total, page, limit }) => {
          const pages = Math.max(1, Math.ceil(total / limit))
          return items.length === 0 ? (
            <p>Aucune candidature.</p>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Poste</th>
                    <th scope="col">Entreprise</th>
                    <th scope="col">Contrat</th>
                    <th scope="col">Statut</th>
                    <th scope="col">Stack</th>
                    <th scope="col">Relance</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <Link to={`/applications/${a.id}`}>{a.title}</Link>
                      </td>
                      <td>{a.company?.name}</td>
                      <td>{CONTRACTS[a.contract]}</td>
                      <td>{STATUSES[a.status]}</td>
                      <td>{a.stack.join(', ')}</td>
                      <td>{formatDate(a.next_action_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <nav className="pagination" aria-label="Pagination">
                <button type="button" disabled={page <= 1} onClick={() => goTo(page - 1)}>
                  Précédent
                </button>
                <span>
                  Page {page} sur {pages} ({total} candidatures)
                </span>
                <button type="button" disabled={page >= pages} onClick={() => goTo(page + 1)}>
                  Suivant
                </button>
              </nav>
            </>
          )
        }}
      </Fetched>
    </>
  )
}
