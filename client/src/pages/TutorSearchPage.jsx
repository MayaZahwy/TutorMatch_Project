import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';

export default function TutorSearchPage() {
  const [subjects, setSubjects] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    subjectId: '',
    minPrice: '',
    maxPrice: '',
    minRating: '',
    language: '',
    lessonType: '',
    budget: '',
    preferredFormat: '',
    sort: 'rating',
  });

  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.subjects().then((data) => setSubjects(data.subjects)).catch((err) => setError(err.message));
  }, []);

  async function search(e) {
    e?.preventDefault();
    setError('');
    setBusy(true);
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value != null) params.set(key, value);
    });
    try {
      const data = await api.tutors(`?${params.toString()}`);
      setTutors(data.tutors);
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function update(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <main className="page">
      <h1>Find tutors</h1>
      <p className="muted">
        Filter by subject, price, rating, language, and lesson format. A match score appears when
        you set subject, budget, or preferred format.
      </p>
      {error && <div className="error-banner">{error}</div>}

      <form className="card-panel form-grid" onSubmit={search}>
        <div className="grid-2">
          <label>
            Subject
            <select value={filters.subjectId} onChange={(e) => update('subjectId', e.target.value)}>
              <option value="">Any</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Teaching language
            <input
              value={filters.language}
              onChange={(e) => update('language', e.target.value)}
              placeholder="e.g. Arabic"
            />
          </label>
          <label>
            Min price
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => update('minPrice', e.target.value)}
            />
          </label>
          <label>
            Max price
            <input
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(e) => update('maxPrice', e.target.value)}
            />
          </label>
          <label>
            Min rating
            <input
              type="number"
              min="1"
              max="5"
              step="0.1"
              value={filters.minRating}
              onChange={(e) => update('minRating', e.target.value)}
            />
          </label>
          <label>
            Lesson type
            <select
              value={filters.lessonType}
              onChange={(e) => update('lessonType', e.target.value)}
            >
              <option value="">Any</option>
              <option value="online">Online</option>
              <option value="in_person">In person</option>
              <option value="both">Both</option>
            </select>
          </label>
          <label>
            Budget (match)
            <input
              type="number"
              min="0"
              value={filters.budget}
              onChange={(e) => update('budget', e.target.value)}
            />
          </label>
          <label>
            Preferred format (match)
            <select
              value={filters.preferredFormat}
              onChange={(e) => update('preferredFormat', e.target.value)}
            >
              <option value="">Any</option>
              <option value="online">Online</option>
              <option value="in_person">In person</option>
              <option value="both">Both</option>
            </select>
          </label>
        </div>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Searching…' : 'Search'}
        </button>
      </form>

      <div className="stack" style={{ marginTop: '1.5rem' }}>
        {!searched && (
          <p className="muted">Set any filters you want, then click Search to see tutors.</p>
        )}
        {searched && tutors.length === 0 && (
          <p className="muted">No tutors match these filters.</p>
        )}
        <ul className="list">
          {tutors.map((tutor) => (
            <li key={tutor.id} className="card-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                <div>
                  <h2 style={{ margin: '0 0 0.35rem' }}>{tutor.name}</h2>
                  <p className="muted" style={{ margin: 0 }}>
                    ${Number(tutor.hourly_rate).toFixed(2)}/hr · {tutor.lesson_type} ·{' '}
                    {(tutor.languages || []).join(', ') || 'No languages listed'}
                  </p>
                  <p style={{ margin: '0.5rem 0' }}>
                    Rating:{' '}
                    {tutor.average_rating != null
                      ? `${tutor.average_rating} (${tutor.review_count})`
                      : 'No reviews yet'}
                  </p>
                  <p style={{ margin: 0 }}>
                    {(tutor.subjects || []).map((s) => s.name).join(', ') || 'No subjects yet'}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  {tutor.match_score != null && (
                    <div className="badge" style={{ marginBottom: '0.5rem' }}>
                      Match {tutor.match_score}
                    </div>
                  )}
                  <Link className="btn" to={`/tutors/${tutor.id}`}>
                    View profile
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
