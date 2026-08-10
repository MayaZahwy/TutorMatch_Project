import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

export default function TutorBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    try {
      const data = await api.tutorBookings();
      setBookings(data.bookings);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function act(action, id) {
    setError('');
    setMessage('');
    try {
      if (action === 'accept') await api.acceptBooking(id);
      if (action === 'reject') await api.rejectBooking(id);
      if (action === 'complete') await api.completeBooking(id);
      if (action === 'cancel') await api.cancelBooking(id);
      setMessage(`Booking ${action}ed.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page">
      <h1>Booking requests</h1>
      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      <ul className="list">
        {bookings.map((b) => (
          <li key={b.id} className="card-panel">
            <strong>{b.student_name}</strong> · <span className="badge">{b.status}</span>
            <p className="muted">
              {String(b.slot_date).slice(0, 10)} {String(b.start_time).slice(0, 5)}–
              {String(b.end_time).slice(0, 5)}
            </p>
            {b.notes && <p>{b.notes}</p>}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {b.status === 'pending' && (
                <>
                  <button className="btn" type="button" onClick={() => act('accept', b.id)}>
                    Accept
                  </button>
                  <button className="btn secondary" type="button" onClick={() => act('reject', b.id)}>
                    Reject
                  </button>
                </>
              )}
              {b.status === 'accepted' && (
                <>
                  <button className="btn" type="button" onClick={() => act('complete', b.id)}>
                    Mark completed
                  </button>
                  <button className="btn secondary" type="button" onClick={() => act('cancel', b.id)}>
                    Cancel
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
      {bookings.length === 0 && <p className="muted">No booking requests yet.</p>}
    </main>
  );
}
