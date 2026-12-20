import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../hooks/useAuth.js'
import LoginPage from './LoginPage.jsx'

// Sans `globals: true`, Testing Library ne nettoie pas le DOM tout seul.
afterEach(cleanup)

const renderLogin = (auth) =>
  render(
    <AuthContext.Provider value={{ user: null, login: vi.fn(), ...auth }}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<h1>Tableau de bord</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )

const fill = async (user, email = 'alice@example.com', password = 'motdepasse123') => {
  await user.type(screen.getByLabelText('E-mail'), email)
  await user.type(screen.getByLabelText('Mot de passe'), password)
  await user.click(screen.getByRole('button', { name: 'Se connecter' }))
}

describe('LoginPage', () => {
  it('envoie l’e-mail et le mot de passe saisis à login', async () => {
    const login = vi.fn().mockResolvedValue()
    renderLogin({ login })
    expect(screen.getByLabelText('Mot de passe')).toHaveAttribute('type', 'password')

    await fill(userEvent.setup())

    expect(login).toHaveBeenCalledTimes(1)
    expect(login).toHaveBeenCalledWith({ email: 'alice@example.com', password: 'motdepasse123' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('n’envoie rien tant que les champs requis sont vides', async () => {
    const login = vi.fn()
    renderLogin({ login })
    await userEvent.setup().click(screen.getByRole('button', { name: 'Se connecter' }))
    expect(login).not.toHaveBeenCalled()
  })

  it('affiche le message de l’API quand la connexion est refusée', async () => {
    const login = vi.fn().mockRejectedValue({
      response: { status: 401, data: { message: 'Email ou mot de passe incorrect' } },
    })
    renderLogin({ login })

    await fill(userEvent.setup())

    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect')
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeEnabled()
  })

  it('affiche les erreurs de validation de l’API sous le champ concerné', async () => {
    const login = vi.fn().mockRejectedValue({
      response: {
        status: 400,
        data: { message: 'Données invalides', details: [{ field: 'email', message: 'E-mail invalide' }] },
      },
    })
    renderLogin({ login })

    await fill(userEvent.setup())

    const email = await screen.findByLabelText('E-mail')
    expect(email).toBeInvalid()
    expect(email).toHaveAccessibleDescription('E-mail invalide')
  })

  it('signale un serveur injoignable', async () => {
    renderLogin({ login: vi.fn().mockRejectedValue(new Error('Network Error')) })
    await fill(userEvent.setup())
    expect(await screen.findByRole('alert')).toHaveTextContent('Serveur injoignable.')
  })

  it('désactive le bouton pendant l’envoi', async () => {
    let resolve
    const login = vi.fn(() => new Promise((r) => (resolve = r)))
    renderLogin({ login })

    await fill(userEvent.setup())
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeDisabled()

    resolve()
    expect(await screen.findByRole('button', { name: 'Se connecter' })).toBeEnabled()
  })

  it('redirige vers le tableau de bord si l’utilisateur est déjà connecté', () => {
    renderLogin({ user: { id: 1, name: 'Alice' } })
    expect(screen.getByRole('heading', { name: 'Tableau de bord' })).toBeInTheDocument()
    expect(screen.queryByLabelText('E-mail')).not.toBeInTheDocument()
  })
})
