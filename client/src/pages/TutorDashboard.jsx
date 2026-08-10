import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function TutorDashboard() {
  const { user } = useAuth();
  return (
    <main className="page stack">
      <h1>Tutor dashboard</h1>
      <p className="muted">Welcome, {user?.name}. Manage your profile, availability, and requests.</p>
      <div className="grid-2">
        <Link className="card-panel" to="/tutor/profile">
          <h2>My profile</h2>
          <p className="muted">Bio, rate, languages, subjects.</p>
        </Link>
        <Link className="card-panel" to="/tutor/availability">
          <h2>Availability</h2>
          <p className="muted">Add open lesson slots.</p>
        </Link>
        <Link className="card-panel" to="/tutor/bookings">
          <h2>Booking requests</h2>
          <p className="muted">Accept, reject, or complete lessons.</p>
        </Link>
      </div>
    </main>
  );
}
