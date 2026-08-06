import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

declare module "next-auth" {
  interface Session {
    needsUsernameSetup?: boolean;
    user: {
      id?: string;
      username?: string;
      email?: string;
      image?: string;
      needsUsernameSetup?: boolean;
    };
  }

  interface User {
    username?: string | null;
  }
}

export const authConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: false,
    }),
  ],
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      const tokenData = token as any;

      if (trigger === "update" && session) {
        if (typeof session.needsUsernameSetup === "boolean") {
          tokenData.needsUsernameSetup = session.needsUsernameSetup;
        }

        if (typeof session.username === "string") {
          tokenData.username = session.username;
        }
      }

      if (user) {
        tokenData.username = user.username ?? undefined;
        tokenData.image = user.image ?? undefined;
        tokenData.needsUsernameSetup = !user.username;
      }

      return token;
    },
    async session({ session, token }) {
      const tokenData = token as any;

      if (session.user) {
        session.needsUsernameSetup = Boolean(tokenData.needsUsernameSetup);
        session.user.needsUsernameSetup = Boolean(tokenData.needsUsernameSetup);
        session.user.username = tokenData.username ?? session.user.username;
      }

      return session;
    },
    async signIn() {
      return true;
    },
  },
} satisfies NextAuthConfig;