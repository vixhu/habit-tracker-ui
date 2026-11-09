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
| POST | `/auth/forget-password` | `{ email }` | May return `reset_token` in dev |
| POST | `/auth/reset-password` | `{ new_password }` | Bearer **reset** token |
| POST | `/auth/verify-email/send` | — | Bearer access |
| POST | `/auth/verify-email/confirm` | `{ verification_code }` | Bearer access |
| POST | `/auth/verify-email/resend` | — | Bearer access |
| GET | `/auth/me` | — | Current user (`username`, `email`, `timezone`, …) |

## Habit schedules (`/habit-schedule`)

| Method | Path | Notes |
|--------|------|-------|
| PUT | `/habit-schedule/replace` | `{ habit_id, schedules[] }` — each schedule: `day_of_week` 0–6 (Mon=0), `target_time`, `is_active` |
| GET | `/habit-schedule/get-all` | All schedules for the user |

Today dashboard and completions require the habit to be scheduled on that date (`day_of_week`).

## Habits (`/habits`)

| Method | Path | Notes |
|--------|------|-------|
| POST | `/habits/create` | Body: `HabitCreate` |
| GET | `/habits/get-all` | Active habits |
| GET | `/habits/get-archive` | Archived |
| GET | `/habits/{id}` | Single habit |
| PUT | `/habits/update` | Body: `HabitUpdate` (includes `id`) |
| POST | `/habits/archive/{id}` | |
| PUT | `/habits/restore/{id}` | |
| DELETE | `/habits/delete/{id}` | |

**HabitCreate / HabitResponse fields:** `title`, `description`, `start_date`, `end_date`, `frequency_type` (`daily` | `weekly` | `monthly`), `frequency_value`, `target_value`, `target_unit` (`count` | `minutes` | `hours`). Flags `is_active`, `is_public`, `is_archived`, `is_completed` (booleans in responses). **Create** returns a message only (no `id`); resolve via `GET /habits/get-all`.

## Completions (`/habit-completion`)

| Method | Path | Notes |
|--------|------|-------|
| POST | `/habit-completion/complete` | `{ habit_id, completed_at, value` (int), `source }` |
| POST | `/habit-completion/undo/{habit_completion_id}` | |
| PUT | `/habit-completion/update` | |
| GET | `/habit-completion/daily/{completion_date}` | |
| GET | `/habit-completion/by-date-range?from_date=&to_date=` | |
| GET | `/habit-completion/by-habit/{habit_id}` | |

## Tracking (`/habit-tracking`)

| Method | Path | Notes |
|--------|------|-------|
| POST | `/habit-tracking/skip-habit/{habit_id}` | |
| POST | `/habit-tracking/undo-skip/{habit_id}` | |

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

**TodaysDashboardResponse:** `date`, `summary` (scheduled/completed/skipped/missed/pending, `completion_rate_today`), `habits[]` (`habit_id`, `title`, `day_status`, `current_streak`, `completion_id`, `value`), `highlights`.

## Streaks (`/streaks`)

Per habit: `/streaks/habit/{habit_id}/current`, `/longest`, `/history`, `/completion-rate`, etc.

## Settings (`/user-settings`)

| GET/PUT | `/user-settings/` | Theme, language, date/time format, notifications, `first_day_of_week` |

## Not available (do not call from UI)

- `/mood/*`, `/routines/*`, `/habits/today`, REST-style `/habits/{id}` CRUD
