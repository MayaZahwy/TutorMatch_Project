import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';

export default function BookLessonPage() {
  const { id } = useParams();
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .tutorAvailability(id)
      .then((data) => setSlots(data.slots))
      .catch((err) => setError(err.message));
  }, [id]);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api.createBooking({
        tutorId: id,
        availabilitySlotId: selected,
        notes,
      });
      setMessage('Booking request sent. The tutor will accept or reject it.');
      setSelected('');
      const data = await api.tutorAvailability(id);
      setSlots(data.slots);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page" style={{ maxWidth: 640 }}>
      <h1>Book a lesson</h1>
      <p className="muted">
        Choose an open slot. <Link to={`/tutors/${id}`}>Back to profile</Link>
      </p>
      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      <form className="card-panel form-grid" onSubmit={onSubmit}>
        <label>
          Available slot
          <select value={selected} onChange={(e) => setSelected(e.target.value)} required>
            <option value="">Select…</option>
            {slots.map((slot) => (
              <option key={slot.id} value={slot.id}>
                {String(slot.slot_date).slice(0, 10)} {String(slot.start_time).slice(0, 5)}–
                {String(slot.end_time).slice(0, 5)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Notes (optional)
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <button className="btn" type="submit" disabled={busy || !selected}>
          {busy ? 'Booking…' : 'Request booking'}
        </button>
      </form>
      {slots.length === 0 && <p className="muted">No open slots for this tutor right now.</p>}
    </main>
  );
}
