# Habit Tracker API contract (UI source of truth)

Base URL: `NEXT_PUBLIC_API_URL` (default `https://habit-tracker-api-iota.vercel.app`).  
Auth: `Authorization: Bearer <access_token>`. Optional header: `X-Timezone` (IANA name).

Swagger: `https://habit-tracker-api-iota.vercel.app/docs` (local: `http://127.0.0.1:8000/docs`)

## Auth (`/auth`)

| Method | Path | Body | Notes |
|--------|------|------|-------|
| POST | `/auth/register` | `UserCreate`: `username`, `email`, `password`, `first_name?`, `last_name?`, `timezone?` | No tokens returned |
| POST | `/auth/login` | `{ username, password }` | Returns `access_token`, `refresh_token`, `token_type` |
| POST | `/auth/refresh` | `{ refresh_token }` | New token pair |
| POST | `/auth/logout` | — | Bearer access token |
| POST | `/auth/password-reset/request` | `{ email }` | May return `reset_token` in dev |
| POST | `/auth/password-reset/confirm` | `{ new_password }` | Bearer **reset** token |
| POST | `/auth/email-verification/send` | — | Bearer access |
| POST | `/auth/email-verification/confirm` | `{ verification_code }` | Bearer access |
| POST | `/auth/email-verification/resend` | — | Bearer access |
| GET | `/auth/me` | — | Current user (`username`, `email`, `timezone`, …) |

## Habit schedules (`/habit-schedules`)

| Method | Path | Notes |
|--------|------|-------|
| PUT | `/habits/{habit_id}/schedules` | `{ habit_id, schedules[] }` — each schedule: `day_of_week` 0–6 (Mon=0), `target_time`, `is_active` |
| GET | `/habit-schedules` | All schedules for the user |

Today dashboard and completions require the habit to be scheduled on that date (`day_of_week`).

## Habits (`/habits`)

| Method | Path | Notes |
|--------|------|-------|
| POST | `/habits` | Body: `HabitCreate` |
| GET | `/habits` | Active habits |
| GET | `/habits/archived` | Archived |
| GET | `/habits/{habit_id}` | Single habit |
| PUT | `/habits/{habit_id}` | Body: `HabitUpdate` |
| PATCH | `/habits/{habit_id}/archive` | |
| PATCH | `/habits/{habit_id}/restore` | |
| DELETE | `/habits/{habit_id}` | |

**HabitCreate / HabitResponse fields:** `title`, `description`, `start_date`, `end_date`, `frequency_type` (`daily` | `weekly` | `monthly`), `frequency_value`, `target_value`, `target_unit` (`count` | `minutes` | `hours`). Flags `is_active`, `is_public`, `is_archived`, `is_completed` (booleans in responses). **Create** returns a message only (no `id`); resolve via `GET /habits`.

## Completions (`/habit-completions`)

| Method | Path | Notes |
|--------|------|-------|
| POST | `/habit-completions` | `{ habit_id, completed_at, value` (int), `source }` |
| DELETE | `/habit-completions/{completion_id}` | Undo completion |
| PUT | `/habit-completions/{completion_id}` | Update completion |
| GET | `/habit-completions/date/{completion_date}` | |
| GET | `/habit-completions?from_date=&to_date=` | |
| GET | `/habits/{habit_id}/completions` | |

## Tracking (`/habit-events`)

| Method | Path | Notes |
|--------|------|-------|
| POST | `/habits/{habit_id}/events/skip` | |
| DELETE | `/habits/{habit_id}/events/skip` | Undo skip |

## Dashboard (`/dashboard`)

| Method | Path | Query |
|--------|------|-------|
| GET | `/dashboard/today` | `date?` |
| GET | `/dashboard/today/completions-summary` | `date?` |
| GET | `/dashboard/daily-streaks` | `date?` |
| GET | `/dashboard/weekly` | `week_start?` |
| GET | `/dashboard/upcoming` | `days`, `include_today_pending` |
| GET | `/dashboard/at-risk` | `date?` |
| GET | `/dashboard/recent-activity` | `limit?` |

**DayStatus:** `success` | `failure` | `skipped` | `not_scheduled` | `pending`

**TodayDashboardResponse:** `date`, `summary` (scheduled/completed/skipped/missed/pending, `completion_rate_today`), `habits[]` (`habit_id`, `title`, `day_status`, `current_streak`, `completion_id`, `value`), `highlights`.

## Streaks (`/streaks`)

Per habit: `/habits/{habit_id}/streaks/current`, `/longest`, `/history`, `/completion-rate`, etc.

## Settings (`/user-settings`)

| GET/PUT | `/user-settings` | Theme, language, date/time format, notifications, `first_day_of_week` |

## Not available (do not call from UI)

- `/mood/*`, `/routines/*`, `/habits/today`, REST-style `/habits/{id}` CRUD
