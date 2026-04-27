# Full-Stack Fitness Tracker Web App

A complete fitness tracker with workout logging, nutrition management, analytics, streak system, BMI calculations, goals, planner, CSV export, reminders mock, and smart suggestions.

## Tech Stack
- Frontend: HTML, CSS, Vanilla JavaScript, Chart.js
- Backend: Node.js, Express.js
- Database: MySQL
- Architecture: MVC (`routes`, `controllers`, `models`)

## Project Structure
```text
client/
  css/
  js/
  index.html
  dashboard.html
server/
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
  server.js
schema.sql
API_DOCS.md
```

## Setup
1. Create MySQL DB and tables:
   - Run `schema.sql` in MySQL.
2. Backend setup:
   ```bash
   cd server
   npm install
   copy .env.example .env
   ```
3. Update `.env` credentials:
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
   - `JWT_SECRET`
4. Start server:
   ```bash
   npm run dev
   ```
5. Open app:
   - Visit the URL printed in logs, e.g. `http://localhost:5000` or fallback `http://localhost:5001+`.

## Main Features
- JWT authentication with hashed passwords.
- Dashboard cards for workouts, calories, streak, and motivational messages.
- Workout CRUD with search/filter and auto calorie estimation.
- Workout CRUD includes edit flow and server-side pagination.
- Exercise library with custom exercise support.
- Nutrition/meal tracking and macro summaries.
- Goal-based workout and meal suggestions.
- Analytics charts include burned vs consumed, weekly frequency, category split, and lifting volume.
- Goals/targets tracking and weekly workout planner (`planner` table).
- BMI calculator integrated in profile API.
- CSV workout export and frontend reminder mock notifications.
- Dark/light mode toggle and responsive mobile-first UI.

## Notes
- This project uses MySQL connection pooling and parameterized SQL queries only.
- Input validation and sanitized checks are applied on all core APIs.
- Startup safety is enabled: DB preflight with retries and automatic fallback when the default port is already in use.
