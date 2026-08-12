import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <section className="hero-shell">
      <div className="hero-media" aria-hidden="true" />
      <div className="hero-content">
        <p className="brand-mark">TutorMatch</p>
        <h1>Private lessons, matched to you.</h1>
        <p className="hero-copy">
          Compare tutors by subject, budget, format, and rating — then book a time that fits your
          week.
        </p>
        <div className="hero-actions">
          <Link className="btn" to="/tutors">
            Browse tutors
          </Link>
          <Link className="btn secondary" to="/register">
            Create an account
          </Link>
        </div>
      </div>
    </section>
  );
}
