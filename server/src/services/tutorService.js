import pool from '../db/pool.js';
import { AppError } from '../utils/AppError.js';
import { scoreTutor } from './matchingService.js';

function mapTutorRow(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    bio: row.bio,
    hourly_rate: Number(row.hourly_rate),
    languages: row.languages || [],
    lesson_type: row.lesson_type,
    subjects: row.subjects || [],
    average_rating: row.average_rating != null ? Number(row.average_rating) : null,
    review_count: Number(row.review_count || 0),
    open_slots_count: Number(row.open_slots_count || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
    match_score: row.match_score,
  };
}

const tutorSelectBase = `
  SELECT
    t.id,
    t.user_id,
    u.name,
    t.bio,
    t.hourly_rate,
    t.languages,
    t.lesson_type,
    t.created_at,
    t.updated_at,
    COALESCE(
      (
        SELECT json_agg(json_build_object('id', s.id, 'name', s.name) ORDER BY s.name)
        FROM tutor_subjects ts
        JOIN subjects s ON s.id = ts.subject_id
        WHERE ts.tutor_id = t.id
      ),
      '[]'::json
    ) AS subjects,
    ROUND(AVG(r.rating)::numeric, 2) AS average_rating,
    COUNT(DISTINCT r.id) AS review_count,
    (
      SELECT COUNT(*)::int
      FROM availability_slots a
      WHERE a.tutor_id = t.id
        AND a.status = 'open'
        AND (a.slot_date + a.start_time) >= NOW()
    ) AS open_slots_count
  FROM tutors t
  JOIN users u ON u.id = t.user_id
  LEFT JOIN reviews r ON r.tutor_id = t.id
`;

export async function getTutorByUserId(userId) {
  const { rows } = await pool.query(
    `${tutorSelectBase}
     WHERE t.user_id = $1 AND u.is_active = TRUE
     GROUP BY t.id, u.name`,
    [userId]
  );
  return rows[0] ? mapTutorRow(rows[0]) : null;
}

export async function getTutorById(id) {
  const { rows } = await pool.query(
    `${tutorSelectBase}
     WHERE t.id = $1 AND u.is_active = TRUE
     GROUP BY t.id, u.name`,
    [id]
  );
  if (!rows[0]) {
    throw new AppError('Tutor not found', 404);
  }
  return mapTutorRow(rows[0]);
}

export async function createProfile(userId, data) {
  const existing = await getTutorByUserId(userId);
  if (existing) {
    throw new AppError('Tutor profile already exists', 409);
  }

  const { bio = '', hourly_rate, languages = [], lesson_type } = data;
  if (hourly_rate == null || Number(hourly_rate) <= 0) {
    throw new AppError('hourly_rate must be a positive number', 400);
  }
  if (!['online', 'in_person', 'both'].includes(lesson_type)) {
    throw new AppError('lesson_type must be online, in_person, or both', 400);
  }
  if (!Array.isArray(languages)) {
    throw new AppError('languages must be an array', 400);
  }

  const { rows } = await pool.query(
    `INSERT INTO tutors (user_id, bio, hourly_rate, languages, lesson_type)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [userId, String(bio), Number(hourly_rate), languages.map((l) => String(l).trim()).filter(Boolean), lesson_type]
  );

  return getTutorById(rows[0].id);
}

export async function updateProfile(userId, data) {
  const existing = await getTutorByUserId(userId);
  if (!existing) {
    throw new AppError('Create a tutor profile first', 404);
  }

  const bio = data.bio != null ? String(data.bio) : existing.bio;
  const hourly_rate =
    data.hourly_rate != null ? Number(data.hourly_rate) : existing.hourly_rate;
  const languages =
    data.languages != null
      ? data.languages.map((l) => String(l).trim()).filter(Boolean)
      : existing.languages;
  const lesson_type = data.lesson_type != null ? data.lesson_type : existing.lesson_type;

  if (hourly_rate <= 0) {
    throw new AppError('hourly_rate must be a positive number', 400);
  }
  if (!['online', 'in_person', 'both'].includes(lesson_type)) {
    throw new AppError('lesson_type must be online, in_person, or both', 400);
  }

  await pool.query(
    `UPDATE tutors
     SET bio = $1, hourly_rate = $2, languages = $3, lesson_type = $4, updated_at = NOW()
     WHERE user_id = $5`,
    [bio, hourly_rate, languages, lesson_type, userId]
  );

  return getTutorByUserId(userId);
}

export async function setSubjects(userId, subjectIds) {
  if (!Array.isArray(subjectIds)) {
    throw new AppError('subjectIds must be an array', 400);
  }

  const tutor = await getTutorByUserId(userId);
  if (!tutor) {
    throw new AppError('Create a tutor profile first', 404);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM tutor_subjects WHERE tutor_id = $1', [tutor.id]);

    for (const subjectId of subjectIds) {
      await client.query(
        `INSERT INTO tutor_subjects (tutor_id, subject_id) VALUES ($1, $2)`,
        [tutor.id, subjectId]
      );
    }

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23503') {
      throw new AppError('One or more subjects were not found', 400);
    }
    throw err;
  } finally {
    client.release();
  }

  return getTutorById(tutor.id);
}

export async function searchTutors(query) {
  const {
    subject,
    subjectId,
    minPrice,
    maxPrice,
    minRating,
    language,
    lessonType,
    budget,
    preferredFormat,
    sort = 'rating',
  } = query;

  const values = [];
  const where = ['u.is_active = TRUE'];

  if (subjectId || subject) {
    values.push(subjectId || subject);
    where.push(`EXISTS (
      SELECT 1 FROM tutor_subjects ts
      JOIN subjects s ON s.id = ts.subject_id
      WHERE ts.tutor_id = t.id
        AND (s.id::text = $${values.length} OR LOWER(s.name) = LOWER($${values.length}))
    )`);
  }

  if (minPrice != null && minPrice !== '') {
    values.push(Number(minPrice));
    where.push(`t.hourly_rate >= $${values.length}`);
  }

  if (maxPrice != null && maxPrice !== '') {
    values.push(Number(maxPrice));
    where.push(`t.hourly_rate <= $${values.length}`);
  }

  if (budget != null && budget !== '') {
    values.push(Number(budget));
    where.push(`t.hourly_rate <= $${values.length}`);
  }

  if (language) {
    values.push(String(language).trim().toLowerCase());
    where.push(`EXISTS (
      SELECT 1 FROM unnest(COALESCE(t.languages, ARRAY[]::text[])) AS lang
      WHERE LOWER(BTRIM(lang)) = $${values.length}
    )`);
  }

  if (lessonType === 'online') {
    where.push(`t.lesson_type IN ('online', 'both')`);
  } else if (lessonType === 'in_person') {
    where.push(`t.lesson_type IN ('in_person', 'both')`);
  } else if (lessonType === 'both') {
    where.push(`t.lesson_type = 'both'`);
  }

  let having = '';
  if (minRating != null && minRating !== '') {
    values.push(Number(minRating));
    having = `HAVING COALESCE(AVG(r.rating), 0) >= $${values.length}`;
  }

  const sql = `
    ${tutorSelectBase}
    WHERE ${where.join(' AND ')}
    GROUP BY t.id, u.name
    ${having}
  `;

  const { rows } = await pool.query(sql, values);
  let tutors = rows.map(mapTutorRow);

  const useMatching = Boolean(subjectId || subject || budget || preferredFormat);
  if (useMatching) {
    tutors = tutors.map((tutor) => ({
      ...tutor,
      match_score: scoreTutor(tutor, {
        budget: budget != null && budget !== '' ? Number(budget) : null,
        preferredFormat: preferredFormat || null,
        language: language || null,
      }),
    }));
    tutors.sort((a, b) => {
      if (b.match_score !== a.match_score) return b.match_score - a.match_score;
      const ratingDiff = (b.average_rating || 0) - (a.average_rating || 0);
      if (ratingDiff !== 0) return ratingDiff;
      return a.hourly_rate - b.hourly_rate;
    });
  } else if (sort === 'price_asc') {
    tutors.sort((a, b) => a.hourly_rate - b.hourly_rate);
  } else if (sort === 'price_desc') {
    tutors.sort((a, b) => b.hourly_rate - a.hourly_rate);
  } else {
    tutors.sort((a, b) => (b.average_rating || 0) - (a.average_rating || 0));
  }

  return tutors;
}
