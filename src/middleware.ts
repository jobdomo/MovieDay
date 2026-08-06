// src/middleware.ts
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const username = (req.auth as any)?.username ?? (req.auth as any)?.user?.username;
  const needsUsernameSetup = Boolean(
    (req.auth as any)?.needsUsernameSetup ?? (req.auth as any)?.user?.needsUsernameSetup
  );

  const isSetupPage = nextUrl.pathname === "/auth/setup-username";

  // If logged in but missing a username -> force to setup page
  if (isLoggedIn && (needsUsernameSetup || !username) && !isSetupPage) {
    return NextResponse.redirect(new URL("/auth/setup-username", nextUrl));
  }

  // If username exists and user tries to revisit setup page -> send home
  if (isLoggedIn && !needsUsernameSetup && username && isSetupPage) {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};