# TutorMatch

Private lessons booking platform where students find and compare tutors, book lessons, and leave reviews; tutors manage profiles, subjects, availability, and booking requests; administrators manage users and view statistics.

## Features

- Student / tutor registration and login (JWT)
- Tutor profiles (bio, rate, languages, lesson format, subjects)
- Subject search and filtering (price, rating, language, lesson type)
- Rule-based tutor matching score (no ML)
- Availability slots and booking lifecycle (pending → accepted/rejected → completed)
- Reviews and average ratings
- Admin user management and stats dashboard

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, plain CSS (no Tailwind) |
| Backend | Node.js, Express |
| Database | PostgreSQL via Supabase |
| Auth | bcrypt + JWT (custom Express auth, not Supabase Auth) |

## Architecture

```text
React (Vite)
   → REST API (/api/...)
   → Express routes + auth/role middleware
   → Controllers → Services
   → PostgreSQL (Supabase) via node-postgres (pg)
```

## Repository structure

```text
client/   React frontend
server/   Express API + SQL migrations
```

## Supabase setup (required once)

1. Create a project at [https://supabase.com](https://supabase.com).
2. Open **Project Settings → Database** and copy the PostgreSQL connection URI.
3. Prefer the connection pooler URI if offered; append `?sslmode=require` if needed.
4. Copy `server/.env.example` to `server/.env` and fill in values:

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/postgres?sslmode=require
JWT_SECRET=long-random-string-at-least-32-chars
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

5. Copy `client/.env.example` to `client/.env` (optional; defaults work locally):

```env
VITE_API_URL=http://localhost:5000/api
```

**Never commit `.env` files.** They are listed in root, `client/`, and `server/` `.gitignore` files.

This app does **not** use Supabase Auth or frontend Supabase keys. React talks only to Express.

## Database setup

```bash
cd server
npm install
npm run migrate
```

This applies:

- `001_init.sql` — core tables
- `002_seed_subjects.sql` — sample subjects

### Create the first admin

Public registration only allows `student` or `tutor`. Create an admin with:

```bash
cd server
npm run create-admin -- "Admin Name" admin@example.com "YourSecurePassword"
```

## Running the app

```bash
# Terminal 1 — API
cd server
npm run dev

# Terminal 2 — UI
cd client
npm install
npm run dev
```

- Frontend: http://localhost:5173  
- API health: http://localhost:5000/api/health (returns `{ "status": "ok", "db": "ok" }` when connected)

## User roles

| Role | Capabilities |
| --- | --- |
| Student | Search tutors, book lessons, cancel own bookings, review completed lessons |
| Tutor | Profile, subjects, availability, accept/reject/complete bookings |
| Admin | List/deactivate users, view stats |

## API overview

| Method | Endpoint | Auth |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Any logged-in user |
| GET | `/api/subjects` | Public |
| GET | `/api/tutors` | Public (filters + optional match scoring) |
| GET | `/api/tutors/:id` | Public |
| POST/PUT | `/api/tutors/me` | Tutor |
| PUT | `/api/tutors/me/subjects` | Tutor |
| CRUD | `/api/tutors/me/availability` | Tutor |
| POST | `/api/bookings` | Student |
| GET | `/api/bookings/me` | Student |
| GET | `/api/bookings/tutor` | Tutor |
| PATCH | `/api/bookings/:id/accept\|reject\|cancel\|complete` | Role-specific |
| POST | `/api/reviews` | Student |
| GET | `/api/admin/users`, `/api/admin/stats` | Admin |

Errors use `{ "message": "..." }`.

## Tutor matching (presentation-friendly)

When search includes subject / budget / preferred format, the API scores tutors in `matchingService.js`:

- +40 subject already matched by SQL filter  
- up to +25 price vs budget  
- +15 lesson format fit  
- up to +15 rating  
- up to +5 upcoming open slots  

Results are sorted by `match_score`.

## Security notes

- Passwords hashed with bcrypt
- JWT stored in browser `localStorage` as `tutormatch_token`
- Parameterized SQL via `pg`
- Role checks on protected routes
- Database credentials never exposed to the React app

## Out of scope (v1)

Online payments, video lessons, AI recommendations, calendar sync, mobile apps, chat.
