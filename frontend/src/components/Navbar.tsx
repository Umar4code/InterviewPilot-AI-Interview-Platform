import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">✈️ Interview Pilot</Link>
      <div className="links">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/resume">Resume</Link>
            <Link to="/interview/new">New Interview</Link>
            <Link to="/history">History</Link>
            <span className="text-muted">Hi, {user?.name}</span>
            <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">
              <button className="btn">Sign Up</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
