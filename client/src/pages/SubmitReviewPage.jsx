import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api.js';

export default function SubmitReviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.createReview({ bookingId: id, rating: Number(rating), comment });
      navigate('/student/bookings');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page" style={{ maxWidth: 520 }}>
      <h1>Submit review</h1>
      <p className="muted">
        <Link to="/student/bookings">Back to bookings</Link>
      </p>
      {error && <div className="error-banner">{error}</div>}
      <form className="card-panel form-grid" onSubmit={onSubmit}>
        <label>
          Rating (1–5)
          <input
            type="number"
            min="1"
            max="5"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            required
          />
        </label>
        <label>
          Comment
          <textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Submitting…' : 'Submit review'}
        </button>
      </form>
    </main>
  );
}
