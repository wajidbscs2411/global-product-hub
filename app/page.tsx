
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const countries = [
  { name: "United States", code: "usa", flag: "🇺🇸", region: "North America" },
  { name: "United Kingdom", code: "uk", flag: "🇬🇧", region: "Europe" },
  { name: "Canada", code: "canada", flag: "🇨🇦", region: "North America" },
  { name: "Germany", code: "germany", flag: "🇩🇪", region: "Europe" },
  { name: "France", code: "france", flag: "🇫🇷", region: "Europe" },
  { name: "Italy", code: "italy", flag: "🇮🇹", region: "Europe" },
  { name: "Spain", code: "spain", flag: "🇪🇸", region: "Europe" },
];

export default function Home() {
  const [search, setSearch] = useState("");

  const filteredCountries = useMemo(
    () =>
      countries.filter((country) =>
        country.name.toLowerCase().includes(search.toLowerCase())
      ),
    [search]
  );

  return (
    <main className="min-h-screen overflow-hidden bg-[#080f1d] text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b1424]/75 shadow-2xl shadow-black/20 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-5">
          <Link href="/" className="text-base font-black tracking-tight sm:text-2xl">
            GLOBAL <span className="text-orange-400">PRODUCT HUB</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-gray-300 md:flex">
            <a href="#home" className="transition hover:text-orange-400">Home</a>
            <a href="#countries" className="transition hover:text-orange-400">Countries</a>
            <a href="#about" className="transition hover:text-orange-400">About</a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/admin/login"
              aria-label="Admin Login"
              className="rounded-xl border border-white/20 bg-white/[0.07] px-3 py-2.5 text-xs font-semibold text-gray-200 shadow-lg backdrop-blur-xl transition hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-300 sm:px-4 sm:text-sm"
            >
              Admin
            </Link>

            <a
              href="#countries"
              className="rounded-xl border border-orange-400/30 bg-orange-500 px-3 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-400 sm:px-4 sm:text-sm"
            >
              Explore →
            </a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="home" className="relative isolate px-5 pb-24 pt-24 sm:pb-32 sm:pt-32">
        <div className="pointer-events-none absolute -right-32 top-0 -z-10 h-96 w-96 rounded-full bg-orange-500/15 blur-[120px]" />
        <div className="pointer-events-none absolute -left-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-blue-500/15 blur-[120px]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/10 blur-[110px]" />

        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-orange-400/25 bg-white/[0.06] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-orange-300 shadow-xl shadow-black/10 backdrop-blur-xl">
            <span className="text-lg">🌍</span>
            Discover Products Worldwide
          </div>

          <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            Explore the World
            <span className="mt-2 block bg-gradient-to-r from-orange-300 via-orange-400 to-amber-500 bg-clip-text text-transparent">
              One Product at a Time.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-gray-400 sm:text-lg">
            Discover product collections from seven countries.
            Explore global trends and find inspiration from around the world.
          </p>

          <a
            href="#countries"
            className="mt-10 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-4 font-bold text-white shadow-xl shadow-orange-500/20 transition duration-300 hover:-translate-y-1 hover:shadow-orange-500/40"
          >
            Explore Countries <span className="text-xl">→</span>
          </a>

          {/* STATS */}
          <div className="mt-20 grid grid-cols-3 gap-3 sm:gap-6">
            {[
              { value: "07", label: "Countries" },
              { value: "Global", label: "Collections" },
              { value: "24/7", label: "Online Access" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/[0.045] px-2 py-6 shadow-xl shadow-black/10 backdrop-blur-xl transition hover:border-orange-400/30 sm:py-8"
              >
                <p className="text-2xl font-black text-orange-400 sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-[10px] text-gray-400 sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COUNTRIES */}
      <section id="countries" className="relative border-y border-white/[0.06] bg-white/[0.015] px-5 py-20 sm:py-24">
        <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-orange-500/[0.06] blur-[100px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-400">
                Explore Worldwide
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                Browse by Country
              </h2>
              <p className="mt-3 text-sm text-gray-400 sm:text-base">
                Choose a country to explore its product collection.
              </p>
            </div>

            <div className="relative w-full md:max-w-sm">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-orange-400">
                ⌕
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search countries..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.06] py-4 pl-12 pr-4 text-sm text-white shadow-xl shadow-black/10 outline-none backdrop-blur-xl transition placeholder:text-gray-500 focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCountries.map((country, index) => (
              <Link
                key={country.code}
                href={`/country/${country.code}`}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] p-7 shadow-xl shadow-black/10 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-orange-400/40 hover:shadow-2xl hover:shadow-orange-500/10"
              >
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-orange-500/[0.08] blur-2xl transition duration-500 group-hover:bg-orange-500/20" />

                <div className="relative flex items-center justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07] text-4xl shadow-inner backdrop-blur-xl transition duration-300 group-hover:scale-110 group-hover:border-orange-400/30">
                    {country.flag}
                  </div>
                  <span className="text-sm font-bold tracking-widest text-gray-600">
                    0{index + 1}
                  </span>
                </div>

                <div className="relative mt-7">
                  <h3 className="text-xl font-extrabold transition group-hover:text-orange-300">
                    {country.name}
                  </h3>
                  <p className="mt-2 text-sm text-gray-400">{country.region}</p>
                </div>

                <div className="relative mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500 transition group-hover:text-orange-300">
                    View Collection
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.07] text-lg text-orange-400 transition duration-300 group-hover:border-orange-400 group-hover:bg-orange-500 group-hover:text-white">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {filteredCountries.length === 0 && (
            <p className="rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-center text-gray-400 backdrop-blur-xl">
              No country found. Try another search.
            </p>
          )}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative overflow-hidden px-5 py-24">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/[0.08] blur-[110px]" />

        <div className="relative mx-auto max-w-4xl rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] px-6 py-14 text-center shadow-2xl shadow-black/20 backdrop-blur-2xl sm:px-14">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-400">
            About Our Platform
          </p>
          <h2 className="mt-5 text-3xl font-black leading-tight sm:text-4xl">
            One Platform.
            <span className="block text-orange-400">
              Seven Markets. Endless Discovery.
            </span>
          </h2>
          <p className="mt-6 leading-8 text-gray-400">
            Global Product Hub brings product collections from different
            countries together in one simple and easy-to-explore destination.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#060c16] px-5 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-lg font-black">
              GLOBAL <span className="text-orange-400">PRODUCT HUB</span>
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Explore Products Around the World.
            </p>
          </div>

          <p className="text-sm text-gray-500">
            Global Product Hub. All rights reserved.
          </p>

          <p className="text-sm font-semibold text-orange-400">
            Founded & Developed by Wajid
          </p>
        </div>
      </footer>
    </main>
  );
}
