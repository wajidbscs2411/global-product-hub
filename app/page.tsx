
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
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b1424]/90 shadow-xl backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-5 sm:py-4">

          <Link href="/" className="text-sm font-black tracking-tight sm:text-2xl">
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
              className="rounded-lg border border-white/20 bg-white/[0.07] px-3 py-2 text-xs font-semibold text-gray-200 transition hover:border-orange-400/50 hover:text-orange-300 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
            >
              Admin
            </Link>

            <a
              href="#countries"
              className="rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-400 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
            >
              Explore →
            </a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section
        id="home"
        className="relative isolate px-4 pb-9 pt-10 sm:px-5 sm:pb-20 sm:pt-24"
      >
        <div className="pointer-events-none absolute -right-32 top-0 -z-10 h-80 w-80 rounded-full bg-orange-500/15 blur-[110px]" />
        <div className="pointer-events-none absolute -left-32 bottom-0 -z-10 h-80 w-80 rounded-full bg-blue-500/15 blur-[110px]" />

        <div className="mx-auto max-w-5xl text-center">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-white/[0.06] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-orange-300 backdrop-blur-xl sm:mb-7 sm:px-5 sm:text-xs sm:tracking-[0.18em]">
            <span className="text-base sm:text-lg">🌍</span>
            Discover Products Worldwide
          </div>

          <h1 className="text-[32px] font-black leading-[1.15] tracking-tight sm:text-5xl lg:text-7xl">
            Explore the World
            <span className="mt-1 block bg-gradient-to-r from-orange-300 via-orange-400 to-amber-500 bg-clip-text text-transparent sm:mt-2">
              One Product at a Time.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-400 sm:mt-7 sm:text-lg sm:leading-8">
            Discover product collections from seven countries.
            Explore global trends and find inspiration from around the world.
          </p>

          <a
            href="#countries"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-orange-500/20 transition hover:-translate-y-1 sm:mt-9 sm:gap-3 sm:px-8 sm:py-4 sm:text-base"
          >
            Explore Countries <span className="text-lg">→</span>
          </a>
        </div>
      </section>

      {/* COUNTRIES */}
      <section
        id="countries"
        className="relative scroll-mt-20 border-y border-white/[0.06] bg-white/[0.02] px-3 py-8 sm:px-5 sm:py-20"
      >
        <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-orange-500/[0.06] blur-[100px]" />

        <div className="relative mx-auto max-w-7xl">

          <div className="mb-6 flex flex-col gap-4 sm:mb-12 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-400 sm:text-sm">
                Explore Worldwide
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-tight sm:mt-3 sm:text-4xl">
                Browse by Country
              </h2>

              <p className="mt-2 text-xs text-gray-400 sm:mt-3 sm:text-base">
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
                className="w-full rounded-xl border border-white/10 bg-white/[0.06] py-3 pl-12 pr-4 text-sm text-white outline-none backdrop-blur-xl transition placeholder:text-gray-500 focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/10 sm:py-4"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {filteredCountries.map((country, index) => (
              <Link
                key={country.code}
                href={`/country/${country.code}`}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] p-3 shadow-xl shadow-black/10 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-orange-400/40 hover:shadow-orange-500/10 sm:rounded-2xl sm:p-7 sm:hover:-translate-y-2"
              >
                <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-orange-500/[0.08] blur-2xl transition group-hover:bg-orange-500/20" />

                <div className="relative flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07] text-2xl shadow-inner transition group-hover:scale-110 group-hover:border-orange-400/30 sm:h-16 sm:w-16 sm:rounded-2xl sm:text-4xl">
                    {country.flag}
                  </div>

                  <span className="text-[10px] font-bold tracking-widest text-gray-600 sm:text-sm">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="relative mt-3 sm:mt-7">
                  <h3 className="text-sm font-extrabold leading-5 transition group-hover:text-orange-300 sm:text-xl sm:leading-normal">
                    {country.name}
                  </h3>

                  <p className="mt-1 text-[10px] text-gray-400 sm:mt-2 sm:text-sm">
                    {country.region}
                  </p>
                </div>

                <div className="relative mt-3 flex items-center justify-between border-t border-white/10 pt-3 sm:mt-7 sm:pt-5">
                  <span className="text-[9px] font-bold uppercase tracking-wide text-gray-500 transition group-hover:text-orange-300 sm:text-xs sm:tracking-wider">
                    View Collection
                  </span>

                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/[0.07] text-sm text-orange-400 transition group-hover:border-orange-400 group-hover:bg-orange-500 group-hover:text-white sm:h-10 sm:w-10 sm:text-lg">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {filteredCountries.length === 0 && (
            <p className="rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-center text-gray-400">
              No country found. Try another search.
            </p>
          )}
        </div>
      </section>

      {/* STATS */}
      <section className="px-3 py-8 sm:px-5 sm:py-14">
        <div className="mx-auto grid max-w-5xl grid-cols-3 gap-2 sm:gap-6">
          {[
            { value: "07", label: "Countries" },
            { value: "Global", label: "Collections" },
            { value: "24/7", label: "Online Access" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/10 bg-white/[0.045] px-1 py-4 text-center shadow-xl backdrop-blur-xl transition hover:border-orange-400/30 sm:rounded-2xl sm:px-2 sm:py-8"
            >
              <p className="text-xl font-black text-orange-400 sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-1 text-[9px] text-gray-400 sm:mt-2 sm:text-sm">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="relative overflow-hidden px-4 py-10 sm:px-5 sm:py-24">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-500/[0.08] blur-[110px]" />

        <div className="relative mx-auto max-w-4xl rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] px-5 py-9 text-center shadow-2xl backdrop-blur-2xl sm:rounded-3xl sm:px-14 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400 sm:text-sm">
            About Our Platform
          </p>

          <h2 className="mt-4 text-2xl font-black leading-tight sm:mt-5 sm:text-4xl">
            One Platform.
            <span className="block text-orange-400">
              Seven Markets. Endless Discovery.
            </span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-gray-400 sm:mt-6 sm:leading-8">
            Global Product Hub brings product collections from different
            countries together in one simple and easy-to-explore destination.
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#060c16] px-4 py-8 sm:px-5 sm:py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:gap-5 sm:text-left">
          <div>
            <p className="text-base font-black sm:text-lg">
              GLOBAL <span className="text-orange-400">PRODUCT HUB</span>
            </p>

            <p className="mt-2 text-xs text-gray-500">
              Explore Products Around the World.
            </p>
          </div>

          <p className="text-xs text-gray-500 sm:text-sm">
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
