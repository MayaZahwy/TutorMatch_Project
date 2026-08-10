import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <section className="hero page">
      <p className="badge">Private lessons booking</p>
      <h1>TutorMatch</h1>
      <p>
        Find the right tutor by subject, budget, format, and rating — then book a lesson that
        fits your schedule.
      </p>
      <div className="hero-actions">
        <Link className="btn" to="/tutors">
          Browse tutors
        </Link>
        <Link className="btn secondary" to="/register">
          Create an account
        </Link>
      </div>
    </section>
  );
}
