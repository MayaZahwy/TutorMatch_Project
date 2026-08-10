import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function TutorProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [t, r] = await Promise.all([api.tutor(id), api.tutorReviews(id)]);
        setTutor(t.tutor);
        setReviews(r.reviews);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id]);

  if (error) {
    return (
      <main className="page">
        <div className="error-banner">{error}</div>
      </main>
    );
  }

  if (!tutor) {
    return (
      <main className="page">
        <p>Loading…</p>
      </main>
    );
  }

  return (
    <main className="page stack">
      <div className="card-panel">
        <h1>{tutor.name}</h1>
        <p className="muted">
          ${Number(tutor.hourly_rate).toFixed(2)}/hr · {tutor.lesson_type} ·{' '}
          {(tutor.languages || []).join(', ')}
        </p>
        <p>
          Rating:{' '}
          {tutor.average_rating != null
            ? `${tutor.average_rating} (${tutor.review_count} reviews)`
            : 'No reviews yet'}
        </p>
        <p>{tutor.bio || 'No bio yet.'}</p>
        <p>
          <strong>Subjects:</strong>{' '}
          {(tutor.subjects || []).map((s) => s.name).join(', ') || 'None'}
        </p>
        {user?.role === 'student' && (
          <Link className="btn" to={`/tutors/${tutor.id}/book`}>
            Book a lesson
          </Link>
        )}
        {!user && (
          <p className="muted">
            <Link to="/login">Login as a student</Link> to book a lesson.
          </p>
        )}
      </div>

      <section className="card-panel">
        <h2>Reviews</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        <ul className="list">
          {reviews.map((review) => (
            <li key={review.id}>
              <strong>{review.student_name}</strong> · {review.rating}/5
              <p style={{ margin: '0.25rem 0 0' }}>{review.comment}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
