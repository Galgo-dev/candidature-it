import { useState } from 'react'
import { apiError } from '../api/client.js'

// Formulaire contrôlé : valeurs, envoi en cours, erreurs de l'API réparties par champ.
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }))

  const submit = (fn) => async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await fn(values)
    } catch (err) {
      setError(apiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const errors = error?.fields ?? {}
  // Un détail qui vise un champ absent du formulaire s'affiche avec le message général, pour ne rien perdre.
  const others = Object.entries(errors)
    .filter(([field]) => !(field in values))
    .map(([field, message]) => `${field} : ${message}`)
  const formError = error && [error.message, ...others].join(' — ')

  return { values, setValues, onChange, submit, submitting, errors, formError }
}
