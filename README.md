# CodeFolio

CodeFolio is a developer portfolio builder. Create a profile, add projects and categorized skills, choose a theme, preview the result, and publish it at a vanity URL.

## Features

- Registration, login, and cookie-based sessions
- Profile editor for bio, location, socials, resume, skills, and projects
- Live preview using React Hook Form
- Three themes: Minimal, Corporate, and Cyberpunk
- Private drafts and explicit publish/unpublish workflow
- Public portfolio routes at `/:username`, `/u/:username`, and `/user/:username`
- Portfolio-specific page titles and descriptions
- Contact form that queues messages locally or delivers them through SMTP
- Pro domain-mapping demonstration with simulated verification; it does not configure real DNS or TLS

## Requirements

- Node.js 18 or newer
- npm
- MongoDB is optional for local development. Without `DATABASE_URL`, CodeFolio uses a local JSON file store.

## Run locally

```bash
npm install
Copy-Item .env.example .env
npm run dev
```

The Vite frontend runs at [http://localhost:5173](http://localhost:5173) and proxies `/api` requests to the Express server at [http://localhost:4000](http://localhost:4000). On first server startup, the showcase profiles are seeded automatically.

To create a production frontend bundle and run the Node server:

```bash
npm run build
npm start
```

The server serves the built frontend from `dist` when that directory exists.

## Showcase profiles

- [Minimal: `/demo1`](http://localhost:4000/demo1)
- [Corporate: `/demo2`](http://localhost:4000/demo2)
- [Cyberpunk: `/demo3`](http://localhost:4000/demo3)

The demo accounts use `demo1@codefolio.invalid`, `demo2@codefolio.invalid`, and `demo3@codefolio.invalid`. Their shared lab password is generated into `data/lab-password.txt` on first startup unless `DEMO_PASSWORD` is set. The generated password file is local and ignored by Git.

## Configuration

Copy `.env.example` to `.env` and set values for the environment you are running. Never commit `.env` or production secrets.

| Variable | Purpose |
| --- | --- |
| `PORT` | Express listen port; defaults to `4000`. |
| `DATABASE_URL` | Optional MongoDB connection string. Without it, the local file store is used. |
| `SESSION_SECRET` | Stable secret for signing session cookies. Set this in deployed environments. |
| `CLIENT_ORIGIN` | Allowed browser origin for credentialed API requests. |
| `PUBLIC_ORIGIN` | Canonical public origin used for portfolio SEO metadata. |
| `DEMO_PASSWORD` | Optional shared password for the seeded showcase accounts. |
| `APP_HOSTS` | Comma-separated hostnames belonging to the app, for host routing. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | SMTP server settings for contact delivery. |
| `SMTP_USER`, `SMTP_PASS` | Optional SMTP authentication credentials. |
| `SMTP_FROM` | Sender address required to enable SMTP delivery. |

With SMTP unset, contact messages are appended to `data/outbox.jsonl`; they are not emailed. Configure SMTP before describing contact messages as delivered.

## Useful commands

```bash
npm test                 # Core tests
npm run test:app         # Core and server validation tests
npm run validate:seed    # Validate sample seed data without database writes
npm run build            # Build the frontend into dist/
```

## Project structure

```text
client/src/pages/       Landing, auth, dashboard, and public portfolio pages
client/src/portfolio/   Public theme layouts and shared portfolio components
server/                 Express API, authentication, validation, storage, and mail
core.cjs                Shared URL and theme allowlist logic
data/seed.json          Original sample seed data
```

## Routing and deployment

React Router renders the client pages. Express handles API calls and serves the SPA shell for direct navigation, including vanity profile URLs. The Express server also loads the published profile for public routes and injects server-rendered title and description tags.

Vercel deployment configuration is included. The frontend is built into `dist`, and `api/[...path].js` exposes the Express API as a serverless function. Add these environment variables in the Vercel project settings before deploying:

- `DATABASE_URL`: a reachable MongoDB connection string, such as a MongoDB Atlas URI.
- `SESSION_SECRET`: a long, random secret used to sign session cookies.
- `CLIENT_ORIGIN`: the production Vercel URL, such as `https://your-project.vercel.app`.
- `PUBLIC_ORIGIN`: the canonical production URL used for metadata.
- `APP_HOSTS`: optional comma-separated production/custom hostnames.

The Vercel API intentionally requires MongoDB and a stable `SESSION_SECRET`; it does not use the local JSON file store because serverless filesystem writes are not persistent. Seed showcase profiles against the production database with `DATABASE_URL` set before using the demos. SMTP variables are also required for actual email delivery; otherwise messages are only queued locally, and serverless local queues are not persistent.

Custom domains remain a simulation until DNS ownership, TLS, and production host routing are configured. For a long-running Node deployment instead of Vercel, use `npm run build` followed by `npm start` and configure the same database/session environment variables.

The local file store is intended for development and single-process use; use MongoDB for a deployed multi-instance application. Custom domains are a simulation until DNS ownership, TLS, and production host routing are implemented.
