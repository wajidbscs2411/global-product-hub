
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080f1d] px-4 py-10 text-white">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-orange-500/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-500/15 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <div className="absolute -inset-1 rounded-[30px] bg-gradient-to-br from-orange-500/30 via-transparent to-blue-500/20 blur-xl" />

        <div className="relative rounded-[28px] border border-white/15 bg-white/[0.07] p-7 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-10">
          <div className="mb-9 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-400/30 bg-orange-500/10 text-3xl shadow-lg shadow-orange-500/10">
              🌍
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              GLOBAL <span className="text-orange-400">PRODUCT HUB</span>
            </h1>

            <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-orange-500" />

            <h2 className="mt-6 text-xl font-bold">Welcome Back</h2>
            <p className="mt-2 text-sm text-gray-400">
              Sign in to access your admin dashboard.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Email Address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-white outline-none backdrop-blur-xl transition placeholder:text-gray-500 focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-300">
                Password
              </label>

              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-white outline-none backdrop-blur-xl transition placeholder:text-gray-500 focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/10"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-4 font-bold text-white shadow-lg shadow-orange-500/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-orange-500/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login to Admin Panel →"}
            </button>
          </form>

          <div className="mt-8 border-t border-white/10 pt-6 text-center">
            <p className="text-xs font-medium text-gray-500">
              🔒 Authorized Access Only
            </p>
            <p className="mt-4 text-xs font-semibold text-orange-400">
              Founded & Developed by Wajid
            </p>
          </div>
        </div>

        <p className="mt-7 text-center text-xs text-gray-600">
          © Global Product Hub. All rights reserved.
        </p>
      </div>
    </main>
  );
}
