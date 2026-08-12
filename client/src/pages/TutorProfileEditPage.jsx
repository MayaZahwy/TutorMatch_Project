import { useEffect, useState } from 'react';
import { api } from '../services/api.js';

export default function TutorProfileEditPage() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [form, setForm] = useState({
    bio: '',
    hourly_rate: '',
    languages: '',
    lesson_type: 'online',
  });
  const [exists, setExists] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [subjectData, tutorData] = await Promise.all([api.subjects(), api.myTutor()]);
        setSubjects(subjectData.subjects);
        if (tutorData.tutor) {
          setExists(true);
          setForm({
            bio: tutorData.tutor.bio || '',
            hourly_rate: tutorData.tutor.hourly_rate,
            languages: (tutorData.tutor.languages || []).join(', '),
            lesson_type: tutorData.tutor.lesson_type,
          });
          setSelectedSubjects((tutorData.tutor.subjects || []).map((s) => s.id));
        }
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function toggleSubject(id) {
    setSelectedSubjects((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function saveProfile(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    const payload = {
      bio: form.bio,
      hourly_rate: Number(form.hourly_rate),
      languages: form.languages
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      lesson_type: form.lesson_type,
    };
    try {
      if (exists) {
        await api.updateTutorProfile(payload);
      } else {
        await api.createTutorProfile(payload);
        setExists(true);
      }
      await api.setTutorSubjects(selectedSubjects);
      setMessage('Profile saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page" style={{ maxWidth: 720 }}>
      <h1>My tutor profile</h1>
      <p className="muted">Set your bio, rate, languages, lesson format, and subjects.</p>
      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}
      <form className="card-panel form-grid" onSubmit={saveProfile}>
        <label>
          Bio
          <textarea rows={4} value={form.bio} onChange={(e) => update('bio', e.target.value)} />
        </label>
        <label>
          Hourly rate
          <input
            type="number"
            min="1"
            step="0.01"
            value={form.hourly_rate}
            onChange={(e) => update('hourly_rate', e.target.value)}
            required
          />
        </label>
        <label>
          Languages (comma-separated)
          <input
            value={form.languages}
            onChange={(e) => update('languages', e.target.value)}
            placeholder="English, Arabic"
          />
        </label>
        <label>
          Lesson type
          <select value={form.lesson_type} onChange={(e) => update('lesson_type', e.target.value)}>
            <option value="online">Online</option>
            <option value="in_person">In person</option>
            <option value="both">Both</option>
          </select>
        </label>
        <fieldset>
          <legend>Subjects</legend>
          <div className="grid-2">
            {subjects.map((subject) => (
              <label key={subject.id} className="checkbox-row">
                <input
                  type="checkbox"
                  checked={selectedSubjects.includes(subject.id)}
                  onChange={() => toggleSubject(subject.id)}
                />
                <span>{subject.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Saving…' : exists ? 'Update profile' : 'Create profile'}
        </button>
      </form>
    </main>
  );
}
