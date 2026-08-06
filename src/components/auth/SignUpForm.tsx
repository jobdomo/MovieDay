"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { sendVerificationCode } from "@/actions/verify-email";

export default function SignUpForm() {
  const [error, setError] = useState<string | null>(null);
  const [devError, setDevError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setDevError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const res = await sendVerificationCode(email, name, password);

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else if (res?.success) {
      // Store data in sessionStorage for verification page
      sessionStorage.setItem(
        "signupData",
        JSON.stringify({
          email: res.email,
          username: res.username,
          expiresAt: res.expiresAt,
        })
      );
      sessionStorage.setItem("signupPassword", password); // Store password temporarily
      sessionStorage.setItem("verificationCode", res.code); // Store code for dev testing - REMOVE IN PRODUCTION
      // Redirect to verification page
      router.push("/auth/verify-email");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && (
        <div className="p-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg">
          {error}
          {devError && process.env.NODE_ENV === "development" && (
            <div className="mt-2 text-xs text-gray-600 font-mono">
              Debug: {devError}
            </div>
          )}
        </div>
      )}
      <div>
        <input
          name="name"
          type="text"
          placeholder="Username"
          className="w-full rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#009951] focus:outline-none focus:ring-2 focus:ring-[#009951]/20"
          required
        />
      </div>
      <div>
        <input
          name="email"
          type="email"
          placeholder="name@example.com"
          className="w-full rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#009951] focus:outline-none focus:ring-2 focus:ring-[#009951]/20"
          required
        />
      </div>
      <div>
        <input
          name="password"
          type="password"
          placeholder="Create a password (8+ chars, 1 uppercase, 1 lowercase, 1 symbol)"
          className="w-full rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#009951] focus:outline-none focus:ring-2 focus:ring-[#009951]/20"
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          • At least 8 characters
          <br />
          • 1 uppercase letter (A-Z)
          <br />
          • 1 lowercase letter (a-z)
          <br />
          • 1 symbol (!@#$%^&*)
        </p>
      </div>

      {/* Emerald Glass Button */}
      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center rounded-xl bg-[#009951] border border-emerald-400/40 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#008043] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009951] min-h-11 disabled:opacity-50"
      >
        {loading ? "Sending verification code..." : "Continue"}
      </button>
    </form>
  );
}
