/**
 * Rule-based tutor matching score (0–100).
 * Explainable for academic presentations — no ML.
 */
export function scoreTutor(tutor, { budget, preferredFormat }) {
  let score = 40; // subject already filtered when matching

  if (budget != null && budget > 0) {
    const rate = Number(tutor.hourly_rate);
    if (rate <= budget) {
      const ratio = rate / budget;
      score += Math.round(25 * (1 - ratio * 0.5));
    }
  } else {
    score += 10;
  }

  if (preferredFormat) {
    if (
      tutor.lesson_type === preferredFormat ||
      tutor.lesson_type === 'both' ||
      preferredFormat === 'both'
    ) {
      score += 15;
    }
  } else {
    score += 8;
  }

  const rating = Number(tutor.average_rating || 0);
  score += Math.round((rating / 5) * 15);

  const slots = Number(tutor.open_slots_count || 0);
  score += Math.min(5, slots);

  return Math.max(0, Math.min(100, score));
}
