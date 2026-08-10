import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function StudentDashboard() {
  const { user } = useAuth();
  return (
    <main className="page stack">
      <h1>Student dashboard</h1>
      <p className="muted">Welcome, {user?.name}. Search tutors and manage your bookings.</p>
      <div className="grid-2">
        <Link className="card-panel" to="/tutors">
          <h2>Find tutors</h2>
          <p className="muted">Search and filter private tutors.</p>
        </Link>
        <Link className="card-panel" to="/student/bookings">
          <h2>My bookings</h2>
          <p className="muted">Track requests, cancel, and leave reviews.</p>
        </Link>
      </div>
    </main>
  );
}
