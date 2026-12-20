import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <>
      <header className="topbar">
        <strong>Candidatures IT</strong>
        <nav aria-label="Navigation principale">
          <NavLink to="/" end>
            Tableau de bord
          </NavLink>
          <NavLink to="/applications">Candidatures</NavLink>
          <NavLink to="/companies">Entreprises</NavLink>
        </nav>
        <span>{user.name}</span>
        <button type="button" onClick={logout}>
          Déconnexion
        </button>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
