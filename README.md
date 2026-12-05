
# Habit Tracker

A modern habit-tracking application designed to help people build better routines, stay consistent, and visualize their personal progress.

Built around a simple philosophy: building better habits should feel rewarding, not overwhelming.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)

## Overview

Habit Tracker is a productivity and personal development application that helps users establish meaningful habits, monitor their consistency, and develop sustainable routines.

The application combines a minimal user interface with a dedicated backend to provide a structured and intuitive habit-tracking experience.

## Features

### Habit Management

- Create and manage personal habits
- Track daily habit completions
- Monitor habit consistency
- Visualize completion history
- Track current and longest streaks

### Dashboard & Analytics

- Personal productivity dashboard
- Daily progress overview
- Habit performance insights
- Completion statistics
- Historical progress tracking

### User Experience

- Clean and minimal interface
- Responsive application layouts
- User registration and authentication
- Intuitive navigation
- Consistent visual design
- Reusable interface components

## Design Philosophy

Most people already know which habits would improve their lives. The challenge is staying consistent.

Habit Tracker aims to reduce the friction between intention and action through thoughtful interface design, meaningful progress visualization, and a rewarding everyday experience.

The focus is on consistency rather than perfection.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Next.js | Frontend application framework |
| React | Component-based user interface |
| TypeScript | Type-safe development |
| CSS | Styling and responsive layouts |
| PostCSS | CSS processing |
| ESLint | Code quality and consistency |
| Cloudflare Workers | Deployment infrastructure |
| FastAPI | Backend API |
| Git & GitHub | Version control |

## System Architecture

```mermaid
flowchart LR
    A[User] --> B[Next.js Frontend]
    B --> C[FastAPI Backend]
    C --> D[Application Services]
    D --> E[(Database)]
```

The application uses a decoupled frontend and backend architecture, allowing both services to be developed, maintained, and deployed independently.

## Repositories

| Repository | Description |
| --- | --- |
| [habit-tracker-ui](https://github.com/vixhu/habit-tracker-ui) | Frontend application |
| [habit-tracker-api](https://github.com/vixhu/habit-tracker-api) | Backend API and business logic |

## Project Structure

```text
habit-tracker-ui/
├── docs/                 # Project documentation
├── public/               # Static assets
├── src/                  # Application source code
├── .gitignore
├── AGENTS.md             # Agent development guidelines
├── CLAUDE.md             # Development instructions
├── eslint.config.mjs     # Linting configuration
├── next.config.ts        # Next.js configuration
├── package.json          # Dependencies and scripts
├── package-lock.json     # Dependency lock file
├── postcss.config.mjs    # CSS processing configuration
├── tsconfig.json         # TypeScript configuration
├── worker.js             # Cloudflare Worker entry point
├── wrangler.jsonc        # Cloudflare configuration
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- Running Habit Tracker API instance

### 1. Clone the repository

```bash
git clone https://github.com/vixhu/habit-tracker-ui.git
cd habit-tracker-ui
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure the backend

Set up the backend application by following the instructions in the [Habit Tracker API repository](https://github.com/vixhu/habit-tracker-api).

Configure the frontend to communicate with your backend API using the application's required environment settings.

### 4. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Production Build

Create an optimized production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## Code Quality

Run ESLint:

```bash
npx eslint .
```

Check TypeScript types:

```bash
npx tsc --noEmit
```

## Deployment

The repository includes Cloudflare Workers configuration through `worker.js` and `wrangler.jsonc`.

Before deployment, ensure that the backend API URL, environment settings, build output, and Worker configuration are correctly configured.

## Development Principles

- Component-driven development
- Separation of concerns
- Consistent design patterns
- Type-safe application logic
- Responsive and accessible interfaces
- Maintainable frontend architecture
- Performance-conscious development

## Product Roadmap

Potential future improvements:

- [ ] Advanced habit analytics
- [ ] Custom habit schedules
- [ ] Habit categories and tags
- [ ] Personalized reminders
- [ ] Weekly and monthly progress reports
- [ ] Calendar and heatmap visualizations
- [ ] Habit templates
- [ ] Data export
- [ ] Progressive Web App support
- [ ] Offline functionality
- [ ] Gamification and achievements
- [ ] Third-party integrations

## Author

Designed and developed by **Viswajith KS**.

[GitHub](https://github.com/vixhu)

---

Small actions. Consistent progress. Better habits.
