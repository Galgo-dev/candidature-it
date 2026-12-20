import Field, { SelectField } from './Field.jsx'
import { useForm } from '../hooks/useForm.js'
import { CONTRACTS, REMOTES, SOURCES, STATUSES } from '../labels.js'

const EMPTY = {
  company_id: '',
  title: '',
  job_url: '',
  source: 'linkedin',
  contract: 'cdi',
  remote: '',
  stack: '',
  salary_min: '',
  salary_max: '',
  status: 'a_postuler',
  applied_at: '',
  next_action_at: '',
  notes: '',
}

const toValues = (application) =>
  Object.fromEntries(
    Object.keys(EMPTY).map((key) => [
      key,
      key === 'stack' ? application.stack.join(', ') : (application[key] ?? ''),
    ]),
  )

// Les champs vides partent en null (colonnes nullables) ; la stack devient un tableau normalisé.
const toPayload = (v) => ({
  ...Object.fromEntries(Object.entries(v).map(([key, value]) => [key, value === '' ? null : value])),
  company_id: Number(v.company_id),
  salary_min: v.salary_min === '' ? null : Number(v.salary_min),
  salary_max: v.salary_max === '' ? null : Number(v.salary_max),
  stack: v.stack
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean),
})

// Création (sans `application`) et édition. `onSubmit` reçoit le corps de la requête et peut rejeter avec une erreur Axios.
export default function ApplicationForm({ application, companies, onSubmit }) {
  const form = useForm(application ? toValues(application) : EMPTY)
  const { values, onChange, errors } = form
  const field = (name) => ({ name, value: values[name], onChange, error: errors[name] })

  return (
    <form className="form-grid" onSubmit={form.submit((v) => onSubmit(toPayload(v)))}>
      <Field label="Intitulé du poste" required {...field('title')} />
      <SelectField
        label="Entreprise"
        required
        empty="Choisir une entreprise"
        options={Object.fromEntries(companies.map((c) => [c.id, c.name]))}
        {...field('company_id')}
      />
      <Field label="Lien de l'offre" type="url" {...field('job_url')} />
      <SelectField label="Source" options={SOURCES} {...field('source')} />
      <SelectField label="Contrat" options={CONTRACTS} {...field('contract')} />
      <SelectField label="Télétravail" options={REMOTES} empty="Non précisé" {...field('remote')} />
      <Field label="Stack (technologies séparées par des virgules)" {...field('stack')} />
      <Field label="Salaire minimum (k€ brut annuel)" type="number" min="0" {...field('salary_min')} />
      <Field
        label="Salaire maximum (k€ brut annuel)"
        type="number"
        min={values.salary_min || 0}
        {...field('salary_max')}
      />
      <SelectField label="Statut" options={STATUSES} {...field('status')} />
      <Field label="Date de candidature" type="date" {...field('applied_at')} />
      <Field label="Date de relance" type="date" {...field('next_action_at')} />
      <Field label="Notes" as="textarea" rows="4" {...field('notes')} />
      {form.formError && (
        <p role="alert" className="error">
          {form.formError}
        </p>
      )}
      <button type="submit" disabled={form.submitting}>
        Enregistrer
      </button>
    </form>
  )
}
