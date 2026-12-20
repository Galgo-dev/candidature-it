import { Link, Navigate } from 'react-router-dom'
import Brand from '../components/Brand.jsx'
import Field from '../components/Field.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useForm } from '../hooks/useForm.js'

export default function LoginPage() {
  const { user, login } = useAuth()
  const form = useForm({ email: '', password: '' })
  const { values, onChange, errors } = form

  if (user) return <Navigate to="/" replace />

  return (
    <main className="auth">
      <Brand />
      <h1>Connexion</h1>
      <form onSubmit={form.submit(login)}>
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
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="current-password"
          required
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
          Se connecter
        </button>
      </form>
      <p>
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </p>
    </main>
  )
}
