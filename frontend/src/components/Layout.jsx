import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Brand from './Brand.jsx'

const systemTheme = () => (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

export default function Layout() {
  const { user, logout } = useAuth()
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') ?? systemTheme())
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('theme', next)
    document.documentElement.style.colorScheme = next // main.jsx le réapplique au chargement
    setTheme(next)
  }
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
          <button type="button" className="small" onClick={toggleTheme}>
            {theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
          </button>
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
