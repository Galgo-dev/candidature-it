import { Link, Navigate } from 'react-router-dom'
import Brand from '../components/Brand.jsx'
import Field from '../components/Field.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useForm } from '../hooks/useForm.js'

export default function RegisterPage() {
  const { user, register } = useAuth()
  const form = useForm({ name: '', email: '', password: '' })
  const { values, onChange, errors } = form

  if (user) return <Navigate to="/" replace />

  return (
    <main className="auth">
      <Brand />
      <h1>Créer un compte</h1>
      <form onSubmit={form.submit(register)}>
        <Field
          label="Nom"
          name="name"
          autoComplete="name"
          required
          value={values.name}
          onChange={onChange}
          error={errors.name}
        />
        <Field
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={values.email}
          onChange={onChange}
          error={errors.email}
        />
        <Field
          label="Mot de passe (8 caractères minimum)"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={values.password}
          onChange={onChange}
          error={errors.password}
        />
        {form.formError && (
          <p role="alert" className="error">
            {form.formError}
          </p>
        )}
        <button type="submit" disabled={form.submitting}>
          Créer mon compte
        </button>
      </form>
      <p>
        Déjà inscrit ? <Link to="/login">Se connecter</Link>
      </p>
    </main>
  )
}
