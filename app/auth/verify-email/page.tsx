"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { verifyCodeAndCreateAccount } from "@/actions/verify-email";
import Image from "next/image";

export default function VerifyEmailPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [email, setEmail] = useState("");
  const router = useRouter();

  useEffect(() => {
    // Get signup data from session storage
    const signupData = sessionStorage.getItem("signupData");
    if (!signupData) {
      router.push("/auth/signup");
      return;
    }

    const data = JSON.parse(signupData);
    setEmail(data.email);

    // Countdown timer
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [router]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (code.length !== 6) {
      setError("Please enter a 6-digit code");
      setLoading(false);
      return;
    }

    const signupData = sessionStorage.getItem("signupData");
    const password = sessionStorage.getItem("signupPassword");

    if (!signupData || !password) {
      setError("Session expired. Please sign up again.");
      setLoading(false);
      return;
    }

    const data = JSON.parse(signupData);

    // Verify code and create account
    const res = await verifyCodeAndCreateAccount(data.email, code, data.username, password);

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else if (res?.success) {
      // Clear session storage
      sessionStorage.removeItem("signupData");
      sessionStorage.removeItem("signupPassword");

      // Redirect to signin
      router.push("/auth/signin?verified=true");
    }
  }

  function handleResend() {
    // TODO: Implement resend logic
    setError("Resend functionality coming soon");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-6">
      <div className="w-full max-w-sm space-y-6 text-center">
        {/* Header Logo */}
        <div className="flex justify-center items-center gap-2">
          <Image src="/logo.png" alt="logo" width={32} height={32} />
          <h1 className="text-xl font-bold text-gray-900">MovieDay</h1>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900">Verify your email</h2>
          <p className="text-sm text-gray-600 mt-2">
            We sent a 6-digit code to <span className="font-semibold">{email}</span>
          </p>
        </div>

        {/* Timer */}
        <div className={`text-sm font-semibold ${timeLeft < 60 ? "text-red-600" : "text-gray-600"}`}>
          Code expires in: <span className="text-lg">{formatTime(timeLeft)}</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {error && (
            <div className="p-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          {/* Code Input - 6 Digit */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">
              Verification Code
            </label>
            <input
              type="text"
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              maxLength={6}
              className="w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-center text-gray-900 font-mono text-2xl tracking-widest focus:border-[#009951] focus:outline-none focus:ring-2 focus:ring-[#009951]/20"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Enter the 6-digit code from your email</p>
          </div>

          <button
            type="submit"
            disabled={loading || timeLeft === 0}
            className="w-full rounded-xl bg-[#009951] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#008043] disabled:opacity-50 min-h-11"
          >
            {loading ? "Verifying..." : "Verify Email"}
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={timeLeft === 0}
            className="w-full text-sm text-[#009951] hover:text-[#008043] font-medium disabled:opacity-50"
          >
            Didn't receive the code? Resend
          </button>
        </form>
      </div>
    </div>
  );
}
