"use client";

import Image from "next/image";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const [formError, setFormError] = useState<string | null>(null);

  async function handleEmailLogin(formData: FormData) {
    setFormError(null);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: "/",
    });

    if (result?.error) {
      setFormError("Invalid email or password. Please try again.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="container relative min-h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0 bg-white">
      {/* Left Column - Branding Hero Section */}
      <div className="relative hidden h-full flex-col p-10 text-white lg:flex justify-between overflow-hidden bg-gradient-to-b from-[#004826] to-[#009951]">
        <div className="absolute inset-0 bg-black/20 -z-10" />

        <div className="relative z-20 flex items-center">
          <span className="h-[40px] px-4 rounded-[12px] bg-[#D9D9D9]/20 backdrop-blur-md flex items-center gap-2.5 border border-white/20 text-white font-medium text-base shadow-sm">
            <Image
              src="/logo.png"
              alt="MovieDay logo"
              width={20}
              height={20}
              className="w-auto h-auto"
            />
            MovieDay
          </span>
        </div>

        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-lg font-medium text-emerald-50">
              &ldquo;Track your daily movie drops, keep your streaks alive, and see what everyone is watching.&rdquo;
            </p>
            <footer className="text-sm text-emerald-200/80">The MovieDay Team</footer>
          </blockquote>
        </div>
      </div>

      {/* Right Column - Auth Actions */}
      <div className="lg:p-8 flex items-center justify-center bg-white">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px] p-6">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Welcome back
            </h1>
            <p className="text-sm text-gray-600">
              Sign in to access your daily drops and stats
            </p>
          </div>

          {/* Error Notice Banners */}
          {errorParam === "OAuthAccountNotLinked" && (
            <div className="p-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg text-left">
              An account with this email address already exists using password authentication. Please sign in with your email and password below.
            </div>
          )}

          {formError && (
            <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg text-left">
              {formError}
            </div>
          )}

          <div className="grid gap-6">
            {/* Email & Password Login Form */}
            <form action={handleEmailLogin} className="space-y-3">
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
                  placeholder="••••••••"
                  className="w-full rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#009951] focus:outline-none focus:ring-2 focus:ring-[#009951]/20"
                  required
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-md bg-gray-900 px-4 py-2.5 text-sm font-medium text-white shadow transition hover:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
              >
                Sign in with Email
              </button>
            </form>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-gray-500 font-medium">
                  Or continue with
                </span>
              </div>
            </div>

            {/* Google Provider Button */}
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/" })}
              className="inline-flex w-full items-center justify-center gap-3 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-900 shadow-sm transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Google
            </button>
          </div>

          <p className="px-8 text-center text-xs text-gray-500">
            By signing in, you agree to our{" "}
            <a href="#" className="underline underline-offset-4 hover:text-gray-900">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="underline underline-offset-4 hover:text-gray-900">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}