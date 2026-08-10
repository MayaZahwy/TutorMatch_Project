import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .adminStats()
      .then((data) => setStats(data.stats))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <main className="page">
        <div className="error-banner">{error}</div>
      </main>
    );
  }

  if (!stats) {
    return (
      <main className="page">
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main className="page stack">
      <h1>Admin dashboard</h1>
      <div className="grid-2">
        <section className="card-panel">
          <h2>Users by role</h2>
          <ul>
            {stats.users_by_role.map((row) => (
              <li key={row.role}>
                {row.role}: {row.count}
              </li>
            ))}
          </ul>
        </section>
        <section className="card-panel">
          <h2>Bookings by status</h2>
          <ul>
            {stats.bookings_by_status.map((row) => (
              <li key={row.status}>
                {row.status}: {row.count}
              </li>
            ))}
          </ul>
        </section>
        <section className="card-panel">
          <h2>Reviews</h2>
          <p>
            Average rating: {stats.average_rating} ({stats.review_count} reviews)
          </p>
        </section>
      </div>
      <section className="card-panel">
        <h2>Recent bookings</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Tutor</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {stats.recent_bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.student_name}</td>
                <td>{b.tutor_name}</td>
                <td>{b.status}</td>
                <td>{new Date(b.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
