import { Link, useNavigate, useParams } from 'react-router-dom'
import { createApplication, getApplication, updateApplication } from '../api/applications.js'
import { getCompanies } from '../api/companies.js'
import ApplicationForm from '../components/ApplicationForm.jsx'
import Fetched from '../components/Fetched.jsx'
import { useFetch } from '../hooks/useFetch.js'

export default function ApplicationFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const state = useFetch(
    (signal) =>
      Promise.all([getCompanies(signal), id ? getApplication(id, signal) : undefined]),
    id,
  )

  const onSubmit = async (body) => {
    const saved = await (id ? updateApplication(id, body) : createApplication(body))
    navigate(`/applications/${saved.id}`)
  }

  return (
    <>
      <h1>{id ? 'Modifier la candidature' : 'Nouvelle candidature'}</h1>
      <Fetched state={state}>
        {([companies, application]) =>
          companies.length === 0 ? (
            <p>
              Une candidature vise une entreprise :{' '}
              <Link to="/companies">ajoutez d'abord une entreprise</Link>.
            </p>
          ) : (
            <ApplicationForm
              key={id ?? 'new'}
              application={application}
              companies={companies}
              onSubmit={onSubmit}
            />
          )
        }
      </Fetched>
    </>
  )
}
