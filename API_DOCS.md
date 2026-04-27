# Fitness Tracker API Documentation

Base URL: `http://localhost:5000/api`
If `5000` is occupied, server auto-falls back to the next free port and logs it.

## Auth
- `POST /auth/register` - register new user.
- `POST /auth/login` - login and receive JWT.
- `GET /auth/profile` - current user profile (JWT).
- `PUT /auth/profile` - update profile (JWT).

## Workouts
- `GET /workouts` - paginated list with optional filters `page`, `limit`, `from`, `to`, `category`, `search`.
- `POST /workouts` - add workout.
- `PUT /workouts/:id` - update workout.
- `DELETE /workouts/:id` - delete workout.
- `GET /workouts/dashboard/summary` - totals, streak, motivation.
- `GET /workouts/analytics` - strength progress, weekly frequency, category distribution, PRs.
- `GET /workouts/smart-suggestion` - next workout recommendation.
- `GET /workouts/export/csv?from=YYYY-MM-DD&to=YYYY-MM-DD` - export workout history CSV by date range.

## Exercise Library
- `GET /exercises` - list predefined + custom exercises.
- `POST /exercises` - add custom exercise.

## Nutrition
- `GET /meals` - list meals.
- `POST /meals` - track consumed meal (alias of `/meals/track`).
- `POST /meals/track` - track consumed meal.
- `GET /meals/history` - user meal history.
- `GET /meals/summary` - calories/macros summary.
- `GET /meals/suggestions` - goal-based meal ideas.

## Goals
- `GET /goals` - list user goals/targets.
- `POST /goals` - create or update goal target.

## Weekly Planner
- `GET /planner` - list planned workouts.
- `POST /planner` - add planned workout (`day`, `planned_workout`).

## Dashboard Shortcut
- `GET /dashboard` - unified dashboard summary alias.

## Security Notes
- Passwords are hashed with `bcrypt`.
- JWT is required for private routes.
- Input validation is enforced across auth, workout, meal, exercise, goals, and planner routes.
- SQL queries use parameterized placeholders to prevent SQL injection.
