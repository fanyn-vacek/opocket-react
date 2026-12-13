import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { selectCurrentUser, useStore } from '../store/useStore';

export default function Layout() {
  const user = useStore(selectCurrentUser);
  const logout = useStore((s) => s.logout);
  const navigate = useNavigate();

  return (
    <>
      <nav className="navbar">
        <Link to="/feed" className="logo">O:Pocket</Link>
        <ul className="nav-links">
          <li><NavLink to="/feed">Races</NavLink></li>
          {user ? (
            <>
              <li><NavLink to="/my-events">My events</NavLink></li>
              <li><NavLink to="/profile">Profile</NavLink></li>
              <li>
                <button
                  className="link-button"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                >
                  Log out
                </button>
              </li>
            </>
          ) : (
            <li><Link to="/login" className="btn-link">Log In</Link></li>
          )}
        </ul>
      </nav>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <p>&copy; 2026 O:Pocket.</p>
      </footer>
    </>
  );
}
