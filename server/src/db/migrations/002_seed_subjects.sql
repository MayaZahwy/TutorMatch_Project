INSERT INTO subjects (name) VALUES
  ('Mathematics'),
  ('English'),
  ('Physics'),
  ('Chemistry'),
  ('Biology'),
  ('Computer Science'),
  ('History'),
  ('Geography'),
  ('Economics'),
  ('Arabic'),
  ('French'),
  ('Spanish')
ON CONFLICT (name) DO NOTHING;
