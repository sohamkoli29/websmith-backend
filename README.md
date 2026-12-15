# WebSmith Backend

REST API for **WebSmith**, the content management system behind my portfolio. It lets an admin manage projects, content and media from the [WebSmith dashboard](https://github.com/sohamkoli29/websmith-frontend), and serves that content to the public portfolio site.

Built with **Node.js + Express**, using **Supabase (PostgreSQL)** as the database.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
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

| Category      | Technology                                         |
| ------------- | -------------------------------------------------- |
| Runtime       | Node.js (ES modules)                               |
| Framework     | Express.js                                         |
| Database      | Supabase (PostgreSQL)                              |
| Auth          | JWT access + refresh tokens, admin role check      |
| File uploads  | Multer, with signed URLs for private files         |
| Validation    | express-validator                                  |
| Security      | Rate limiting on auth routes, CORS                 |
| Notifications | Push notifications for the admin dashboard         |

## Features

- **Public content API** for the portfolio: about, skills, projects, blogs (by ID or slug), experience, testimonials, services, achievements and certificates
- **Admin CRUD** for every content type, protected by JWT auth and an admin role
- **Contact form** submissions, with an admin inbox (mark read, delete)
- **Media library**: single and multiple uploads, metadata editing, bulk delete, storage stats
- **Dashboard stats** endpoint for the admin overview
- **Secure auth**: login, token refresh, change password, logout, with rate limiting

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
curl http://localhost:5000/api/content/projects
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your own values. Never commit `.env`.

| Variable                    | Description                                              | Example                                       |
| --------------------------- | -------------------------------------------------------- | --------------------------------------------- |
| `PORT`                      | Port the server listens on                               | `5000`                                        |
| `NODE_ENV`                  | Runtime environment                                      | `development`                                 |
| `JWT_SECRET`                | Secret used to sign access and refresh tokens            | a long random string                          |
| `SUPABASE_URL`              | Your Supabase project URL                                | `https://xyz.supabase.co`                     |
| `SUPABASE_ANON_KEY`         | Supabase public (anon) key                               | `eyJhbGciOi...`                               |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only, keep secret)     | `eyJhbGciOi...`                               |
| `CORS_ORIGIN`               | Allowed frontend origin(s), comma-separated              | `http://localhost:5173,http://localhost:5175` |
| `ADMIN_EMAIL`               | Email for the initial admin account                      | `admin@example.com`                           |
| `ADMIN_PASSWORD`            | Password for the initial admin account                   | a strong password                             |
| `ADMIN_NAME`                | Display name for the admin account                       | `Admin`                                       |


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
│   ├── routes/         # auth, content, upload, achievements, certificates
│   ├── controllers/    # Request handlers for each route group
│   ├── middleware/     # JWT auth, admin check, rate limit, validation
│   └── config/         # Supabase client, upload (Multer) config
├── supabase/
│   └── migrations/     # Database schema migrations
├── .env.example
├── package.json
└── server.js           # Entry point
```

---

## API Overview

Base URL: `http://localhost:5000/api`

🔓 = public  🔒 = admin (requires `Authorization: Bearer <token>`)

### Auth — `/api/auth`

| Method | Endpoint            | Description                      |        |
| ------ | ------------------- | -------------------------------- | ------ |
| POST   | `/login`            | Log in (rate limited)            | 🔓     |
| POST   | `/refresh`          | Get a new access token           | 🔓     |
| GET    | `/profile`          | Current user profile             | 🔒     |
| POST   | `/change-password`  | Change password                  | 🔒     |
| POST   | `/logout`           | Log out                          | 🔒     |

### Content — `/api/content`

Resources: `skills`, `projects`, `blogs`, `experience`, `testimonials`, `services`

| Method | Endpoint             | Description                               |    |
| ------ | -------------------- | ----------------------------------------- | -- |
| GET    | `/about`             | About section                             | 🔓 |
| PUT    | `/about`             | Update about section                      | 🔒 |
| GET    | `/:resource`         | List items                                | 🔓 |
| GET    | `/:resource/:id`     | Get one item (blogs also accept a slug)   | 🔓 |
| POST   | `/:resource`         | Create an item                            | 🔒 |
| PUT    | `/:resource/:id`     | Update an item                            | 🔒 |
| DELETE | `/:resource/:id`     | Delete an item                            | 🔒 |
| POST   | `/contact`           | Submit a contact message                  | 🔓 |
| GET    | `/messages`          | List contact messages                     | 🔒 |
| GET    | `/messages/:id`      | Get one message                           | 🔒 |
| PUT    | `/messages/:id`      | Mark read / unread                        | 🔒 |
| DELETE | `/messages/:id`      | Delete a message                          | 🔒 |
| GET    | `/stats`             | Dashboard statistics                      | 🔒 |
| POST   | `/push-token`        | Register a push-notification token        | 🔒 |
| DELETE | `/push-token`        | Remove a push-notification token          | 🔒 |

### Achievements & Certificates — `/api/achievements`, `/api/certificates`

| Method | Endpoint  | Description          |    |
| ------ | --------- | -------------------- | -- |
| GET    | `/`       | List all             | 🔓 |
| GET    | `/:id`    | Get one              | 🔓 |
| POST   | `/`       | Create               | 🔒 |
| PUT    | `/:id`    | Update               | 🔒 |
| DELETE | `/:id`    | Delete               | 🔒 |

### Uploads — `/api/upload`

| Method | Endpoint          | Description                              |    |
| ------ | ----------------- | ---------------------------------------- | -- |
| GET    | `/signed/:id`     | Signed URL for a private file            | 🔓 |
| POST   | `/single`         | Upload one file (field: `file`)          | 🔒 |
| POST   | `/multiple`       | Upload up to 10 files (field: `files`)   | 🔒 |
| POST   | `/profile`        | Upload profile image (field: `image`)    | 🔒 |
| GET    | `/media`          | List media (paginated, sortable)         | 🔒 |
| GET    | `/media/:id`      | Get one media item                       | 🔒 |
| PUT    | `/media/:id`      | Update media metadata                    | 🔒 |
| DELETE | `/media/:id`      | Delete one media item                    | 🔒 |
| DELETE | `/media`          | Delete several (body: `{ ids: [] }`)     | 🔒 |
| GET    | `/stats`          | Storage statistics                       | 🔒 |

---

## Connecting the Frontend

1. Start this backend on `http://localhost:5000`.
2. In **websmith-frontend**, set `VITE_API_URL=http://localhost:5000/api` in `.env`.
3. Make sure `CORS_ORIGIN` here includes the frontend origin (`http://localhost:5173`) so CORS allows requests.

---

## Deployment

Works on any Node.js host (Render, Railway, Fly.io, a VPS).

- **Build command:** `npm install`
- **Start command:** `npm start`
- Add all environment variables in the host's dashboard.
- Set `CORS_ORIGIN` to your deployed dashboard and portfolio URLs.

---

## Troubleshooting

| Problem                          | Fix                                                                 |
| -------------------------------- | ------------------------------------------------------------------- |
| Port already in use              | Change `PORT` in `.env`, or stop the process using it               |
| CORS errors from the dashboard   | `CORS_ORIGIN` must include the exact frontend origin (no trailing `/`) |
| Env variables are `undefined`    | `.env` must be in the project root; restart the server after edits  |
| `Cannot find module`             | Delete `node_modules` and `package-lock.json`, then `npm install`   |

---

## License

[MIT](LICENSE) © [Soham Koli](https://github.com/sohamkoli29)