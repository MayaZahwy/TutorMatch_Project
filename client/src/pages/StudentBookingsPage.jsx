import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';

export default function StudentBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    try {
      const data = await api.myBookings();
      setBookings(data.bookings);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function cancel(id) {
    setError('');
    setMessage('');
    try {
      await api.cancelBooking(id);
      setMessage('Booking cancelled.');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <h1>My bookings</h1>
      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      <ul className="list">
        {bookings.map((b) => (
          <li key={b.id} className="card-panel">
            <strong>{b.tutor_name}</strong> · <span className="badge">{b.status}</span>
            <p className="muted">
              {String(b.slot_date).slice(0, 10)} {String(b.start_time).slice(0, 5)}–
              {String(b.end_time).slice(0, 5)}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['pending', 'accepted'].includes(b.status) && (
                <button className="btn secondary" type="button" onClick={() => cancel(b.id)}>
                  Cancel
                </button>
              )}
              {b.status === 'completed' && !b.has_review && (
                <Link className="btn" to={`/student/bookings/${b.id}/review`}>
                  Leave review
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
      {bookings.length === 0 && <p className="muted">No bookings yet.</p>}
    </main>
  );
}
