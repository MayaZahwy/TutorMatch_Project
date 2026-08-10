import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <main className="page"><p>Loading…</p></main>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <main className="page">
        <div className="error-banner">You do not have access to this page.</div>
        <Link to="/">Go home</Link>
      </main>
    );
  }

  return children;
}
