"use server";

import { db } from "@/lib/db/client"; 
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // 1. Basic Validation
  if (!name || !email || !password) {
    return { error: "All fields are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long." };
  }

  if (!/[A-Z]/.test(password)) {
    return { error: "Password must contain at least one uppercase letter." };
  }

  if (!/[a-z]/.test(password)) {
    return { error: "Password must contain at least one lowercase letter." };
  }

  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return { error: "Password must contain at least one symbol (!@#$%^&*...)." };
  }

  try {
    // 2. Check for Unique Email / Username
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);

    if (existingUser.length > 0) {
      return { error: "An account with this email already exists." };
    }

    // 3. Hash Password (10 Salt Rounds)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Save User to Neon DB
    await db.insert(users).values({
      username: name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    return { success: true };
  } catch (err) {
    console.error("Registration error:", err);
    return { error: "Something went wrong. Please try again." };
  }
}
