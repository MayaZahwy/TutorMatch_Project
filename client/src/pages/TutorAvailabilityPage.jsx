import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

export default function TutorAvailabilityPage() {
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    slot_date: '',
    start_time: '',
    end_time: '',
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    try {
      const data = await api.myAvailability();
      setSlots(data.slots);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createSlot(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.createAvailability(form);
      setMessage('Slot created.');
      setForm({ slot_date: '', start_time: '', end_time: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeSlot(id) {
    setError('');
    try {
      await api.deleteAvailability(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page stack">
      <h1>Manage availability</h1>
      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      <form className="card-panel form-grid" onSubmit={createSlot}>
        <div className="grid-2">
          <label>
            Date
            <input
              type="date"
              value={form.slot_date}
              onChange={(e) => setForm((p) => ({ ...p, slot_date: e.target.value }))}
              required
            />
          </label>
          <label>
            Start
            <input
              type="time"
              value={form.start_time}
              onChange={(e) => setForm((p) => ({ ...p, start_time: e.target.value }))}
              required
            />
          </label>
          <label>
            End
            <input
              type="time"
              value={form.end_time}
              onChange={(e) => setForm((p) => ({ ...p, end_time: e.target.value }))}
              required
            />
          </label>
        </div>
        <button className="btn" type="submit">
          Add slot
        </button>
      </form>

      <ul className="list">
        {slots.map((slot) => (
          <li key={slot.id} className="card-panel" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              {String(slot.slot_date).slice(0, 10)} {String(slot.start_time).slice(0, 5)}–
              {String(slot.end_time).slice(0, 5)} · <span className="badge">{slot.status}</span>
            </div>
            {slot.status !== 'booked' && (
              <button className="btn danger" type="button" onClick={() => removeSlot(slot.id)}>
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
