"use server";

import { db } from "@/lib/db/client";
import { emailVerificationCodes, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Resend } from "resend";
import bcryptjs from "bcryptjs";

const resend = new Resend(process.env.RESEND_API_KEY);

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

  const normalizedEmail = email.toLowerCase();

  // Generate verification code, valid for 10 minutes
  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  // Replace any previous unused code for this email
  await db.delete(emailVerificationCodes).where(eq(emailVerificationCodes.email, normalizedEmail));
  await db.insert(emailVerificationCodes).values({
    email: normalizedEmail,
    code,
    expiresAt,
  });

  await resend.emails.send({
    from: "MovieDay <onboarding@resend.dev>", // Replace with your domain in production
    to: normalizedEmail,
    subject: "Your MovieDay verification code",
    html: `
      <p>Your MovieDay verification code is:</p>
      <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px;">${code}</p>
      <p>This code will expire in 10 minutes.</p>
    `,
  });

  // Return success immediately - user can proceed to verify page
  return {
    success: true,
    email: normalizedEmail,
    username,
    expiresAt: expiresAt.toISOString(),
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

  const normalizedEmail = email.toLowerCase();

  try {
    // Check the code actually matches what was emailed, and hasn't expired
    const [verification] = await db
      .select()
      .from(emailVerificationCodes)
      .where(eq(emailVerificationCodes.email, normalizedEmail))
      .limit(1);

    if (!verification || verification.code !== code || verification.expiresAt < new Date()) {
      return { error: "Invalid or expired verification code." };
    }

    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    if (existingUser.length > 0) {
      return { error: "An account with this email already exists." };
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create user
    await db.insert(users).values({
      email: normalizedEmail,
      username,
      password: hashedPassword,
      emailVerified: new Date(),
    });

    // Code is single-use
    await db.delete(emailVerificationCodes).where(eq(emailVerificationCodes.email, normalizedEmail));

    return {
      success: true,
      message: "Account created successfully. Please sign in.",
    };
  } catch (err) {
    console.error("Verification error:", err);
    return { error: "Failed to create account. Please try again." };
  }
}
