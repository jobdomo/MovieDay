"use server";

import { db } from "@/lib/db/client";
import { users, passwordResetTokens } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { Resend } from "resend";
import bcrypt from "bcryptjs";

const resend = new Resend(process.env.RESEND_API_KEY);

// 1. Trigger Reset Email
export async function requestPasswordReset(email: string) {
  if (!email) return { error: "Email is required." };

  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);

  // Return success even if user not found to prevent email enumeration
  if (existingUser.length === 0) {
    return { success: true };
  }

  // Generate secure token valid for 1 hour
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 3600 * 1000);

  // Delete existing tokens for this email
  await db.delete(passwordResetTokens).where(eq(passwordResetTokens.email, email.toLowerCase()));

  // Insert new token
  await db.insert(passwordResetTokens).values({
    email: email.toLowerCase(),
    token,
    expiresAt,
  });

  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/reset-password?token=${token}`;

  // Send Email via Resend
  await resend.emails.send({
    from: "MovieDay <onboarding@resend.dev>", // Replace with your domain in production
    to: email,
    subject: "Reset your MovieDay password",
    html: `
      <p>Click the link below to reset your MovieDay password:</p>
      <a href="${resetLink}">${resetLink}</a>
      <p>This link will expire in 1 hour.</p>
    `,
  });

  return { success: true };
}

// 2. Perform Password Reset
export async function performPasswordReset(token: string, newPassword: string) {
  if (!token || !newPassword) return { error: "Invalid request." };

  // Verify Token
  const tokenRecord = await db
    .select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.token, token))
    .limit(1);

  if (tokenRecord.length === 0 || tokenRecord[0].expiresAt < new Date()) {
    return { error: "Invalid or expired reset token." };
  }

  const record = tokenRecord[0];

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update User Password
  await db
    .update(users)
    .set({ password: hashedPassword })
    .where(eq(users.email, record.email));

  // Clean up used token
  await db.delete(passwordResetTokens).where(eq(passwordResetTokens.token, token));

  return { success: true };
}
