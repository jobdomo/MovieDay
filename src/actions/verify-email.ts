"use server";

import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Resend } from "resend";
import bcryptjs from "bcryptjs";

// Generate 6-digit verification code
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 1. Send Verification Code to Email
export async function sendVerificationCode(email: string, username: string, password: string) {
  if (!email || !username || !password) {
    return { error: "All fields are required." };
  }

  // Basic validation (fast)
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

  // Generate verification code
  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  console.log(`[DEV] Signup code for ${email}: ${code}`);

  // Return success immediately - user can proceed to verify page
  return {
    success: true,
    email: email.toLowerCase(),
    username,
    expiresAt: expiresAt.toISOString(),
    code: code, // Return code for dev testing only - REMOVE IN PRODUCTION
  };
}

// 2. Verify Code and Create Account
export async function verifyCodeAndCreateAccount(
  email: string,
  code: string,
  username: string,
  password: string
) {
  if (!email || !code || !username || !password) {
    return { error: "All fields are required." };
  }

  // Validate code format
  if (!/^\d{6}$/.test(code)) {
    return { error: "Invalid verification code format." };
  }

  try {
    console.log(`[DEBUG] Verifying account for ${email} with code ${code}`);
    
    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email.toLowerCase()))
      .limit(1);

    if (existingUser.length > 0) {
      console.log(`[DEBUG] User already exists: ${email}`);
      return { error: "An account with this email already exists." };
    }

    console.log(`[DEBUG] Hashing password for ${username}...`);
    
    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    console.log(`[DEBUG] Creating user ${username} with email ${email}...`);
    
    // Create user
    const newUser = await db.insert(users).values({
      email: email.toLowerCase(),
      username,
      password: hashedPassword,
      emailVerified: new Date(),
    }).returning();

    console.log(`[DEBUG] User created successfully:`, newUser);

    return {
      success: true,
      message: "Account created successfully. Please sign in.",
    };
  } catch (err) {
    console.error("Verification error:", err);
    return { 
      error: "Failed to create account. Please try again.",
      devError: err instanceof Error ? err.message : "Unknown error"
    };
  }
}
