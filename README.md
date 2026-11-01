# MovieDay

MovieDay is a social movie diary built around one shared featured movie each
day. Discover the daily pick, log movies you've watched, rate and review them,
and keep a record of your collection on a public profile. The home page also
shows reviews of the daily movie, recent community activity, and personal
watching stats.

## Features

- **Daily movie pick** — everyone sees the same movie for the UTC day. MovieDay
  chooses from TMDB's popular movies, avoids picks from the previous 90 days
  when possible, and saves each daily pick so it stays consistent.
- **Movie diary** — signed-in users can log movies, rate them from 1–10, and
  add or update a written review. A user has one log per movie.
- **Community reviews** — written reviews of the daily movie appear in the
  home-page Top Comments section, ordered by likes. Signed-in users can like
  each review once.
- **Public profiles** — browse a user's logged movie collection and see their
  four selected favorites.
- **Community activity** — the home page shows recently logged movies from
  across the community.
- **Watching stats** — track a current streak by logging a movie on consecutive
  UTC calendar days, plus this-month and last-month movie counts.
- **Movie discovery details** — see TMDB movie information, a countdown to the
  next daily pick, and streaming availability where TMDB provides it.
- **Authentication** — Google OAuth or email/password accounts, with email
  verification through Resend, using Auth.js v5.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router), [React 19](https://react.dev/)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Auth**: [Auth.js / NextAuth v5](https://authjs.dev/) — Google OAuth + Credentials (email/password)
- **Database**: PostgreSQL ([Neon](https://neon.tech/)) via [Drizzle ORM](https://orm.drizzle.team/)
- **Redis utilities**: [Upstash Redis](https://upstash.com/)
- **Validation**: [Zod](https://zod.dev/)
- **Email**: [Resend](https://resend.com/) — verification and password-reset emails
- **Movie data**: [TMDB API](https://www.themoviedb.org/settings/api)
- **Deployment**: [Vercel](https://vercel.com/)

## Project Structure

```
movieday/
├── app/                        # Next.js App Router routes
│   ├── page.tsx / HomePage.tsx # Home page (daily movie, reviews, activity, stats)
│   ├── api/
│   │   ├── auth/[...auth]/     # Auth.js route handler
│   │   ├── server-time/        # Server clock for the countdown timer
│   │   ├── today-movie/        # Daily pick + user state, comments, stats, activity
│   │   └── reviews/            # Load a user's review for a movie
│   ├── auth/                   # Sign in/up, email verification, username setup
│   └── u/[username]/           # Public movie diary and profile
├── src/
│   ├── auth.ts, auth.config.ts # Auth.js configuration
│   ├── middleware.ts
│   ├── actions/                # Auth, movie logging/reviews, comments, favorites
│   ├── components/             # UI, auth, movie, and profile components
│   └── lib/
│       ├── api/tmdb.ts         # TMDB API client
│       ├── db/                 # Drizzle client + schema
│       ├── redis/              # Upstash Redis client
│       ├── dailyDrop.ts        # Select and persist the shared daily movie
│       ├── profile.ts          # Public profile and movie collection data
│       ├── streak.ts           # Streak calculation
│       ├── comments.ts         # Review and like loading
│       └── validations/        # Zod schemas
├── drizzle/                    # Generated SQL migrations
├── .env.example
└── drizzle.config.ts
```

## Setup

### Prerequisites
- Node.js 20.9+
- A PostgreSQL database (e.g. [Neon](https://neon.tech/))
- A [TMDB API key](https://www.themoviedb.org/settings/api)
- A [Resend](https://resend.com/) API key (for email verification)
- A Google OAuth 2.0 client if you want to enable Google sign-in

### Install & configure

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local` (see [Environment Variables](#environment-variables) below).
Google OAuth credentials and Upstash Redis settings are only needed if you use
those integrations.

### Set up the database

```bash
npm run db:migrate   # apply all migrations in drizzle/ to your database
```

Use `npm run db:generate` after changing `src/lib/db/schema.ts` to create a new
migration file — always review the generated SQL before running `db:migrate`
against a real database.

### Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_TMDB_API_KEY` | TMDB API key |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL (optional integration) |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token (optional integration) |
| `GOOGLE_ID` | Google OAuth client ID (optional if using email/password only) |
| `GOOGLE_SECRET` | Google OAuth client secret (optional if using email/password only) |
| `AUTH_SECRET` | Auth.js session secret (generate with `openssl rand -base64 32`) |
| `RESEND_API_KEY` | Resend API key, used for email verification |
| `NEXT_PUBLIC_APP_URL` | Public base URL of the app (used in emailed links) |
| `NODE_ENV` | `development` or `production` |

See [.env.example](.env.example) for the full template. Never commit `.env.local`
or print real secret values.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate a Drizzle migration from `schema.ts` |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:push` | Push schema directly to the DB (dev convenience, no migration history) |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:drop` | Drop all tables (dev only) |

## Deployment (Vercel)

1. Push the repo to GitHub and import it into [Vercel](https://vercel.com/).
2. Add the required variables from [Environment Variables](#environment-variables)
   in the Vercel project settings, using your production database and Resend
   credentials and your production domain for `NEXT_PUBLIC_APP_URL`. Add
   optional integration variables only when enabling those integrations.
3. If Google sign-in is enabled, add
   `https://<your-domain>/api/auth/callback/google` to the Google OAuth client's
   authorized redirect URIs.
4. Run `npm run db:migrate` against the production database before (or right
   after) the first deploy, so the schema is in place.
5. Deploy. Vercel runs `npm run build` automatically.

## Current limitations

- The home page's **Global Rating** card currently displays a static fallback
  value; it is not calculated from MovieDay users' ratings.
- Password-reset server actions exist, but there is no reset-password page in
  the app yet.
