import {
  pgTable,
  text,
  integer,
  timestamp,
  primaryKey,
  uuid,
  date,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { AdapterAccountType } from '@auth/core/adapters';

// ==========================================
// 1. AUTH.JS TABLES
// ==========================================

export const users = pgTable('users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text('name'),
  username: text('username').unique(),
  email: text("email").notNull().unique(),
  emailVerified: timestamp('emailVerified', { mode: 'date' }),
  password: text('password'),
  image: text('image'),
  currentStreak: integer('current_streak').default(0).notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

export const accounts = pgTable(
  'accounts',
  {
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').$type<AdapterAccountType>().notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('providerAccountId').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ]
);

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessions = pgTable('sessions', {
  sessionToken: text('sessionToken').primaryKey(),
  userId: text('userId')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
});

// ==========================================
// 2. MOVIEDAY APPLICATION TABLES
// ==========================================

export const watchedMovies = pgTable('watched_movies', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  tmdbMovieId: integer('tmdb_movie_id').notNull(),
  movieTitle: text('movie_title').notNull(),
  posterPath: text('poster_path'),
  rating: integer('rating'), // 1 to 10 stars
  reviewNotes: text('review_notes'),
  watchedAt: timestamp('watched_at', { mode: 'date' }).defaultNow().notNull(),
  },
  (table) => ({
    // Ensures a user can only have ONE logged entry per movie
    userMovieUnique: uniqueIndex('user_movie_unique').on(
      table.userId,
      table.tmdbMovieId
    ),
  })
);

export const dailyDrops = pgTable('daily_drops', {
  id: uuid('id').defaultRandom().primaryKey(),
  dropDate: date('drop_date', { mode: 'string' }).notNull().unique(), // e.g., '2026-07-30'
  tmdbMovieId: integer('tmdb_movie_id').notNull(),
  title: text('title').notNull(),
  backdropPath: text('backdrop_path'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});