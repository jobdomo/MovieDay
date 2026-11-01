"use server";

import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";

export async function setUsername(formData: FormData) {
  const rawUsername = formData.get("username") as string;
  const username = rawUsername?.trim().toLowerCase();

  // 1. Basic Validation
  if (!username) {
    return { error: "Username is required." };
  }

  if (username.length < 3) {
    return { error: "Username must be at least 3 characters long." };
  }

  if (username.length > 20) {
    return { error: "Username must be less than 20 characters." };
  }

  // Check if username contains only valid characters
  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    return { error: "Username can only contain letters, numbers, underscores, and hyphens." };
  }

  try {
    // 2. Get current user session
    const session = await auth();
    if (!session?.user?.email) {
      return { error: "You must be logged in." };
    }

    // 3. Check if username is already taken
    const existingUsername = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (existingUsername.length > 0) {
      return { error: "This username is already taken." };
    }

    // 4. Update user with username
    await db
      .update(users)
      .set({ username })
      .where(eq(users.email, session.user.email));

    return { success: true };
  } catch (err) {
    console.error("Setup username error:", err);
    return { error: "Something went wrong. Please try again." };
  }
}
