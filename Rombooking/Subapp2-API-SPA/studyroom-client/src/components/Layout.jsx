import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useFlash } from '../context/FlashContext.jsx';
import FlashMessage from './FlashMessage.jsx';

const navClass = ({ isActive }) => (isActive ? 'nav-link active' : 'nav-link');

/** Page frame: navbar, feedback message, page content and footer. */
export default function Layout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { showFlash } = useFlash();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close the mobile menu after navigating
  useEffect(() => setMenuOpen(false), [location.pathname]);

  function handleLogout() {
    logout();
    showFlash('You are logged out.');
    navigate('/');
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="site-header">
        <nav className="navbar navbar-expand-lg" aria-label="Main navigation">
          <div className="container">
            <Link className="navbar-brand" to="/">
              <span className="brand-mark" aria-hidden="true"><i className="bi bi-door-open-fill" /></span>
              StudyRoom
            </Link>
            <button
              className="navbar-toggler"
              type="button"
              aria-controls="mainNav"
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <i className="bi bi-list" />
            </button>

            <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="mainNav">
              <ul className="navbar-nav me-auto">
                <li className="nav-item"><NavLink className={navClass} to="/" end>Home</NavLink></li>
                <li className="nav-item"><NavLink className={navClass} to="/sessions" end>Study sessions</NavLink></li>
                <li className="nav-item"><NavLink className={navClass} to="/rooms">Rooms</NavLink></li>
                {isAuthenticated && (
                  <li className="nav-item"><NavLink className={navClass} to="/profile">My page</NavLink></li>
                )}
              </ul>

              <div className="nav-actions">
                <Link className="btn btn-signal" to="/sessions/new">
                  <i className="bi bi-plus-lg me-1" />Book a room
                </Link>
                {isAuthenticated ? (
                  <>
                    <span className="nav-user">
                      <i className="bi bi-person-circle" /> {user.displayName}
                      {isAdmin && <span className="badge-admin">Admin</span>}
                    </span>
                    <button type="button" className="btn btn-nav" onClick={handleLogout}>Log out</button>
                  </>
                ) : (
                  <>
                    <Link className="btn btn-nav" to="/login">Log in</Link>
                    <Link className="btn btn-nav" to="/register">Register</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>
      </header>

      <main id="main" className="container py-4 py-md-5">
        <FlashMessage />
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">StudyRoom – study room booking for students. ITPE3200 group project, 2026.</div>
      </footer>
    </>
  );
}
