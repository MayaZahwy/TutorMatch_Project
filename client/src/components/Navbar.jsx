import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          TutorMatch
        </Link>
        <nav className="nav-links">
          <NavLink to="/tutors">Find tutors</NavLink>
          {!user && (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
          {user?.role === 'student' && (
            <>
              <NavLink to="/student">Dashboard</NavLink>
              <NavLink to="/student/bookings">My bookings</NavLink>
            </>
          )}
          {user?.role === 'tutor' && (
            <>
              <NavLink to="/tutor">Dashboard</NavLink>
              <NavLink to="/tutor/profile">Profile</NavLink>
              <NavLink to="/tutor/availability">Availability</NavLink>
              <NavLink to="/tutor/bookings">Requests</NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin">Admin</NavLink>
              <NavLink to="/admin/users">Users</NavLink>
            </>
          )}
          {user && (
            <>
              <span className="muted">{user.name}</span>
              <button type="button" className="btn secondary" onClick={logout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
