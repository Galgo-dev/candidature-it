import { useState } from 'react'
import { apiError } from '../api/client.js'
import { createCompany, deleteCompany, getCompanies, updateCompany } from '../api/companies.js'
import Fetched from '../components/Fetched.jsx'
import Field, { SelectField } from '../components/Field.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { useForm } from '../hooks/useForm.js'
import { COMPANY_TYPES } from '../labels.js'

const EMPTY = { name: '', type: 'esn', website: '', notes: '' }

function CompanyForm({ company, onSubmit, onCancel }) {
  const form = useForm(
    company
      ? {
          name: company.name,
          type: company.type,
          website: company.website ?? '',
          notes: company.notes ?? '',
        }
      : EMPTY,
  )
  const { values, onChange, errors } = form
  const field = (name) => ({ name, value: values[name], onChange, error: errors[name] })

  const send = async (v) => {
    await onSubmit({ ...v, website: v.website || null, notes: v.notes || null })
    if (!company) form.setValues(EMPTY)
  }

  return (
    <form
      className="inline"
      onSubmit={form.submit(send)}
      aria-label={company ? `Modifier ${company.name}` : 'Ajouter une entreprise'}
    >
      <Field label="Nom" required {...field('name')} />
      <SelectField label="Type" options={COMPANY_TYPES} {...field('type')} />
      <Field label="Site web" type="url" placeholder="https://" {...field('website')} />
      <Field label="Notes" {...field('notes')} />
      <button type="submit" disabled={form.submitting}>
        {company ? 'Enregistrer' : 'Ajouter'}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel}>
          Annuler
        </button>
      )}
      {form.formError && (
        <p role="alert" className="error">
          {form.formError}
        </p>
      )}
    </form>
  )
}

export default function CompaniesPage() {
  const state = useFetch(getCompanies)
  const [editing, setEditing] = useState(null) // id de l'entreprise en cours d'édition
  const [actionError, setActionError] = useState(null)

  const remove = async (company) => {
    // La suppression emporte les candidatures liées (ON DELETE CASCADE) : on le dit avant.
    if (!window.confirm(`Supprimer ${company.name} et toutes ses candidatures ?`)) return
    setActionError(null)
    try {
      await deleteCompany(company.id)
      state.reload()
    } catch (err) {
      setActionError(apiError(err).message)
    }
  }

  return (
    <>
      <h1>Entreprises</h1>
      <h2>Ajouter une entreprise</h2>
      <div className="panel">
        <CompanyForm
          onSubmit={async (body) => {
            await createCompany(body)
            state.reload()
          }}
        />
      </div>
      {actionError && (
        <p role="alert" className="error">
          {actionError}
        </p>
      )}
      <h2>Mes entreprises</h2>
      <Fetched state={state}>
        {(companies) =>
          companies.length === 0 ? (
            <p>Aucune entreprise pour le moment.</p>
          ) : (
            <ul className="rows">
              {companies.map((company) => (
                <li key={company.id}>
                  {editing === company.id ? (
                    <CompanyForm
                      company={company}
                      onCancel={() => setEditing(null)}
                      onSubmit={async (body) => {
                        await updateCompany(company.id, body)
                        setEditing(null)
                        state.reload()
                      }}
                    />
                  ) : (
                    <>
                      <div className="grow">
                        <span className="title">{company.name}</span>{' '}
                        <span className="tag">{COMPANY_TYPES[company.type]}</span>
                        {company.notes && <p className="muted">{company.notes}</p>}
                      </div>
                      {company.website && (
                        <a className="grow" href={company.website} target="_blank" rel="noreferrer">
                          {company.website}
                        </a>
                      )}
                      <div className="actions">
                        <button
                          type="button"
                          className="small"
                          onClick={() => setEditing(company.id)}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="small danger"
                          onClick={() => remove(company)}
                        >
                          Supprimer
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )
        }
      </Fetched>
    </>
  )
}
