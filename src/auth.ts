import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/lib/db/client";
import { accounts, sessions, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcryptjs from "bcryptjs";
import { authConfig } from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
  }),
  session: { strategy: "jwt" },
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, (credentials.email as string).toLowerCase()))
            .limit(1);

          if (!user || !user.password) {
            return null;
          }

          const passwordMatch = await bcryptjs.compare(
            credentials.password as string,
            user.password
          );

          if (!passwordMatch) {
            return null;
          }

          return {
            id: user.id,
            email: user.email,
            username: user.username ?? undefined,
            image: user.image,
          };
        } catch (error) {
          console.error("Auth error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async session({ session, user, token }) {
      if (!session.user) {
        return session;
      }

      session.needsUsernameSetup = Boolean((token as any)?.needsUsernameSetup);
      session.user.needsUsernameSetup = Boolean((token as any)?.needsUsernameSetup);

      if (user) {
        const currentUser = user as {
          id?: string;
          name?: string | null;
          username?: string;
          email?: string | null;
          image?: string | null;
        };

        if (currentUser.id) {
          session.user.id = currentUser.id;
        }

        session.user.username = currentUser.username ?? (token as any)?.username ?? undefined;
        session.user.email = currentUser.email ?? session.user.email;
        session.user.image = currentUser.image ?? undefined;
        return session;
      }

      if (token?.sub) {
        const [dbUser] = await db
          .select({
            username: users.username,
            image: users.image,
            email: users.email,
          })
          .from(users)
          .where(eq(users.id, token.sub))
          .limit(1);

        session.user.id = token.sub;
        session.user.username = dbUser?.username ?? (token as any)?.username ?? undefined;
        session.user.image = dbUser?.image ?? (token as any).image;
        session.user.email = dbUser?.email ?? session.user.email;
      }

      return session;
    },
  },
});