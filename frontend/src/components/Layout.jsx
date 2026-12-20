import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Brand from './Brand.jsx'

export default function Layout() {
  const { user, logout } = useAuth()
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <nav aria-label="Navigation principale">
            <NavLink to="/" end>
              Tableau de bord
            </NavLink>
            <NavLink to="/applications">Candidatures</NavLink>
            <NavLink to="/companies">Entreprises</NavLink>
          </nav>
          <span className="muted">{user.name}</span>
          <button type="button" className="small" onClick={logout}>
            Déconnexion
          </button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  )
}
