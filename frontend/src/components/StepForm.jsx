import Field, { SelectField } from './Field.jsx'
import { useForm } from '../hooks/useForm.js'
import { OUTCOMES, STEP_TYPES } from '../labels.js'

const EMPTY = { type: 'rh', scheduled_at: '', outcome: 'a_venir', notes: '' }

// Date ISO de l'API -> valeur d'un <input type="datetime-local">, en heure locale.
const toLocalInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

// Ajout (sans `step`) et édition en ligne d'une étape d'entretien.
export default function StepForm({ step, onSubmit, onCancel }) {
  const form = useForm(
    step
      ? {
          type: step.type,
          scheduled_at: toLocalInput(step.scheduled_at),
          outcome: step.outcome,
          notes: step.notes ?? '',
        }
      : EMPTY,
  )
  const { values, onChange, errors } = form
  const field = (name) => ({ name, value: values[name], onChange, error: errors[name] })

  const send = async (v) => {
    await onSubmit({
      ...v,
      scheduled_at: v.scheduled_at ? new Date(v.scheduled_at).toISOString() : null,
      notes: v.notes || null,
    })
    if (!step) form.setValues(EMPTY)
  }

  return (
    <form
      className="inline"
      onSubmit={form.submit(send)}
      aria-label={step ? "Modifier l'étape" : 'Ajouter une étape'}
    >
      <SelectField label="Type" options={STEP_TYPES} {...field('type')} />
      <Field label="Date et heure" type="datetime-local" {...field('scheduled_at')} />
      <SelectField label="Résultat" options={OUTCOMES} {...field('outcome')} />
      <Field label="Notes" {...field('notes')} />
      <button type="submit" disabled={form.submitting}>
        {step ? 'Enregistrer' : 'Ajouter'}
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
