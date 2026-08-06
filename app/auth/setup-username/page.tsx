"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setUsername } from "@/actions/setup-username";
import Image from "next/image";
import { useSession } from "next-auth/react";

export default function SetupUsernamePage() {
  const { update } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const username = String(formData.get("username") ?? "").trim().toLowerCase();
    const res = await setUsername(formData);

    if (res?.error) {
      setError(res.error);
      setLoading(false);
    } else {
      await update({ needsUsernameSetup: false, username });
      router.push("/");
      router.refresh();
    }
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
          <h2 className="text-2xl font-bold text-gray-900">Choose your username</h2>
          <p className="text-sm text-gray-600 mt-1">
            Pick a handle for your MovieDay profile
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {error && (
            <div className="p-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          <div className="relative">
            <span className="absolute left-3.5 top-2.5 text-sm font-semibold text-gray-400">@</span>
            <input
              name="username"
              type="text"
              placeholder="username"
              className="w-full rounded-md border border-gray-300 bg-white pl-8 pr-4 py-2.5 text-sm text-gray-900 focus:border-[#009951] focus:outline-none focus:ring-2 focus:ring-[#009951]/20"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#009951] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#008043] disabled:opacity-50 min-h-11"
          >
            {loading ? "Saving..." : "Complete Setup"}
          </button>
        </form>
      </div>
    </div>
  );
}