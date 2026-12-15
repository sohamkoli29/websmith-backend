# WebSmith Backend

REST API for **WebSmith**, the content management system behind my portfolio. It lets an admin manage projects, content and media from the [WebSmith dashboard](https://github.com/sohamkoli29/websmith-frontend), and serves that content to the public portfolio site.

Built with **Node.js + Express**, using **Supabase (PostgreSQL)** as the database.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Setup Guide](#setup-guide)
- [Environment Variables](#environment-variables)
- [Database Setup (Supabase)](#database-setup-supabase)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [API Overview](#api-overview)
- [Connecting the Frontend](#connecting-the-frontend)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Tech Stack

| Category    | Technology                     |
| ----------- | ------------------------------ |
| Runtime     | Node.js                        |
| Framework   | Express.js                     |
| Database    | Supabase (PostgreSQL)          |
| Auth        | Supabase Auth / JWT            |
| Storage     | Supabase Storage               |
| Config      | Environment variables (`.env`) |

---

## Prerequisites

- **Node.js** v18+ (v20 recommended)
- **npm** v9+
- **Git**
- A free **[Supabase](https://supabase.com/)** project

---

## Setup Guide

```bash
# 1. Clone
git clone https://github.com/sohamkoli29/websmith-backend.git
cd websmith-backend

# 2. Install dependencies
npm install

# 3. Create your env file
cp .env.example .env          # macOS / Linux
copy .env.example .env        # Windows

# 4. Start the server
npm run dev                   # development (auto-reload)
npm start                     # production
```

The API runs at **http://localhost:5000**. Check it with:

```bash
curl http://localhost:5000/api/health
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your own values. Never commit `.env`.

| Variable                    | Description                                  | Example                   |
| --------------------------- | -------------------------------------------- | ------------------------- |
| `PORT`                      | Port the server listens on                   | `5000`                    |
| `NODE_ENV`                  | Runtime environment                          | `development`             |
| `CLIENT_URL`                | Dashboard origin allowed by CORS             | `http://localhost:5173`   |
| `SUPABASE_URL`              | Your Supabase project URL                    | `https://xyz.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase key (keep secret)       | `eyJhbGciOi...`           |

---

## Database Setup (Supabase)

Each developer uses their own Supabase project.

```bash
npm install -g supabase                       # install the CLI
supabase login                                # log in
supabase link --project-ref YOUR_PROJECT_ID   # link your project
supabase db push                              # apply migrations
```

`supabase db push` applies the SQL migrations in `supabase/migrations/`.

---

## Available Scripts

| Command       | Description                           |
| ------------- | ------------------------------------- |
| `npm run dev` | Start with auto-reload (development)  |
| `npm start`   | Start in production mode              |

---

## Project Structure

```
websmith-backend/
├── src/
│   ├── routes/         # API route definitions
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth, error handling, etc.
│   └── config/         # Supabase client and app config
├── supabase/
│   └── migrations/     # Database schema migrations
├── .env.example
├── package.json
└── server.js           # Entry point
```

---

## API Overview

Base URL: `http://localhost:5000/api`

| Method | Endpoint              | Description                 | Auth   |
| ------ | --------------------- | --------------------------- | ------ |
| GET    | `/health`             | Health check                | —      |
| POST   | `/auth/login`         | Admin login                 | —      |
| GET    | `/projects`           | List portfolio projects     | —      |
| POST   | `/projects`           | Create a project            | Admin  |
| PUT    | `/projects/:id`       | Update a project            | Admin  |
| DELETE | `/projects/:id`       | Delete a project            | Admin  |
| POST   | `/uploads`            | Upload an image or file     | Admin  |

---

## Connecting the Frontend

1. Start this backend on `http://localhost:5000`.
2. In **websmith-frontend**, set `VITE_API_URL=http://localhost:5000/api` in `.env`.
3. Make sure `CLIENT_URL` here matches the frontend origin (`http://localhost:5173`) so CORS allows requests.

---

## Deployment

Works on any Node.js host (Render, Railway, Fly.io, a VPS).

- **Build command:** `npm install`
- **Start command:** `npm start`
- Add all environment variables in the host's dashboard.
- Set `CLIENT_URL` to your deployed dashboard URL.

---

## Troubleshooting

| Problem                          | Fix                                                                 |
| -------------------------------- | ------------------------------------------------------------------- |
| Port already in use              | Change `PORT` in `.env`, or stop the process using it               |
| CORS errors from the dashboard   | `CLIENT_URL` must exactly match the frontend origin (no trailing `/`) |
| Env variables are `undefined`    | `.env` must be in the project root; restart the server after edits  |
| `Cannot find module`             | Delete `node_modules` and `package-lock.json`, then `npm install`   |

---

## License

[MIT](LICENSE) © [Soham Koli](https://github.com/sohamkoli29)