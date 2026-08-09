# MovieDay

A modern movie discovery application built with Next.js, React, TypeScript, and Tailwind CSS. Search for movies, view details, and discover where to watch them with real-time streaming provider information powered by the TMDB API.

## 🚀 Tech Stack

- **Frontend Framework**: [Next.js 16](https://nextjs.org/) - React framework with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- **Authentication**: [Auth.js / NextAuth v5](https://authjs.dev/) - Sign-in, session, and account management
- **Database ORM**: [Drizzle ORM](https://orm.drizzle.team/) - Type-safe SQL toolkit
- **Database**: [PostgreSQL](https://www.postgresql.org/) - Persistent application data
- **Caching**: [Upstash Redis](https://upstash.com/) - Serverless Redis for caching and sessions
- **Validation**: [Zod](https://zod.dev/) - Runtime schema validation
- **Email**: [Resend](https://resend.com/) - Email delivery for auth flows
- **Security**: [bcryptjs](https://www.npmjs.com/package/bcryptjs) - Password hashing
- **Icons**: [Lucide React](https://lucide.dev/) - Consistent icon set
- **Movie API**: [TMDB API](https://www.themoviedb.org/settings/api) - Movie data source
- **HTTP Client**: [Axios](https://axios-http.com/) - Promise-based HTTP client
- **Deployment**: [Vercel](https://vercel.com/) - Next.js native hosting

## 📁 Project Structure

```
movieday/
├── .github/
│   └── copilot-instructions.md    # GitHub Copilot customization
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── page.tsx               # Home page
│   │   ├── layout.tsx             # Root layout
│   │   └── globals.css            # Global styles
│   ├── components/                # React components
│   │   ├── ui/                    # Reusable UI components
│   │   └── movie/                 # Movie-specific components
│   │       └── MovieCard.tsx      # Movie card component
│   └── lib/                       # Utility functions
│       ├── api/
│       │   └── tmdb.ts           # TMDB API client
│       ├── redis/
│       │   └── client.ts         # Redis cache client
│       └── constants.ts          # App constants
├── public/                        # Static assets
├── .env.example                  # Environment variables template
├── next.config.js               # Next.js configuration
├── tailwind.config.ts           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Project dependencies
└── README.md                    # This file
```

## 🛠️ Installation

### Prerequisites
- Node.js 18+ or higher
- npm 9+ or yarn 4+

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   # Copy the example file
   cp .env.example .env.local
   ```

3. **Get API Credentials**

    - **TMDB API Key**:
     1. Visit [The Movie Database (TMDB)](https://www.themoviedb.org/settings/api)
     2. Create an account or login
     3. Request an API key
     4. Copy your API key to `NEXT_PUBLIC_TMDB_API_KEY` in `.env.local`

    - **Database**:
       1. Create a PostgreSQL database
       2. Copy the connection string to `DATABASE_URL` in `.env.local`

   - **Upstash Redis**:
     1. Visit [Upstash Console](https://console.upstash.com/)
     2. Create a new Redis database
     3. Copy the `REST URL` and `REST TOKEN`
     4. Add them to `.env.local`

    - **Auth.js / NextAuth**:
       1. Add an auth secret and your OAuth credentials
       2. Set `AUTH_SECRET` and provider keys in `.env.local`

    - **Resend**:
       1. Create a Resend account and verify a sending domain
       2. Add `RESEND_API_KEY` and your sender address to `.env.local`

## 🎯 Quick Start

### Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm run build
npm start
```

### Lint Code
```bash
npm run lint
```

## 📚 Features

### Core Features (Ready to Implement)
- ✅ **Movie Search** - Search for movies by title
- ✅ **Movie Details** - View ratings, synopsis, and metadata
- ✅ **Streaming Providers** - Show where to watch movies
- ✅ **Redis Caching** - Improve performance
- ✅ **Responsive Design** - Works on all devices
- ✅ **TypeScript** - Full type safety

## 🔑 Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_TMDB_API_KEY=your_api_key_here
DATABASE_URL=your_postgres_connection_string_here
UPSTASH_REDIS_REST_URL=your_url_here
UPSTASH_REDIS_REST_TOKEN=your_token_here
AUTH_SECRET=your_auth_secret_here
RESEND_API_KEY=your_resend_key_here
RESEND_FROM=your_verified_sender_here
NODE_ENV=development
```

## 🚀 Deployment

### Deploy to Vercel
```bash
vercel deploy
```

Add your environment variables in Vercel Settings and deploy.

## 📖 Documentation

- [Next.js Documentation](https://nextjs.org/docs)
- [TMDB API Documentation](https://developer.themoviedb.org/docs)
- [Upstash Documentation](https://upstash.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 📄 License

Open source project.
