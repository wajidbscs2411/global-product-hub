
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";

const countries: Record<string, { name: string; flag: string }> = {
  usa: { name: "United States", flag: "🇺🇸" },
  uk: { name: "United Kingdom", flag: "🇬🇧" },
  canada: { name: "Canada", flag: "🇨🇦" },
  germany: { name: "Germany", flag: "🇩🇪" },
  france: { name: "France", flag: "🇫🇷" },
  italy: { name: "Italy", flag: "🇮🇹" },
  spain: { name: "Spain", flag: "🇪🇸" },
};

type ProductImage = {
  id: number;
  image_url: string;
  sort_order: number | null;
};

function CountryGallery() {
  const params = useParams();
  const code = String(params.code).toLowerCase();
  const country = countries[code];

  const [images, setImages] = useState<ProductImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadImages() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("products")
        .select("id, image_url, sort_order")
        .eq("country", code)
        .order("sort_order", { ascending: true });

      if (error) {
        setError(error.message);
        setImages([]);
      } else {
        setImages(data || []);
      }

      setLoading(false);
    }

    if (country) {
      loadImages();
    } else {
      setLoading(false);
    }
  }, [code]);

  const showMessage = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2500);
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showMessage("Image link copied successfully!");
    } catch {
      showMessage("Unable to copy link. Please try again.");
    }
  };

  const downloadImage = async (url: string, index: number) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Download failed");

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = blobUrl;
      link.download = `${code}-product-${index + 1}.jpg`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(blobUrl);
      showMessage("Image downloaded!");
    } catch {
      showMessage("Download failed. Please try again.");
    }
  };

  if (!country) {
    return (
      <main className="min-h-screen bg-[#080f1d] p-10 text-center text-white">
        <p className="text-2xl font-bold">Country not found.</p>
        <Link href="/" className="mt-5 inline-block text-orange-400">
          Return Home →
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#080f1d] text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b1424]/80 px-5 py-4 shadow-2xl backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link href="/" className="text-lg font-black sm:text-2xl">
            GLOBAL <span className="text-orange-400">PRODUCT HUB</span>
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-bold text-gray-200 backdrop-blur-xl transition hover:border-orange-400/40 hover:bg-orange-500 hover:text-white"
          >
            ← Home
          </Link>
        </div>
      </header>

      {/* COUNTRY HERO */}
      <section className="relative isolate overflow-hidden px-5 py-20 text-center sm:py-28">
        <div className="pointer-events-none absolute -right-20 -top-20 -z-10 h-80 w-80 rounded-full bg-orange-500/15 blur-[110px]" />
        <div className="pointer-events-none absolute -left-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-blue-500/15 blur-[110px]" />

        <div className="mx-auto max-w-4xl">
          <div className="inline-flex items-center gap-3 rounded-full border border-orange-400/25 bg-white/[0.06] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-orange-300 backdrop-blur-xl">
            <span>🌍</span> Global Collection
          </div>

          <div className="mt-8 text-6xl drop-shadow-2xl sm:text-7xl">
            {country.flag}
          </div>

          <h1 className="mt-6 text-3xl font-black tracking-tight sm:text-5xl">
            {country.name}
            <span className="block mt-2 bg-gradient-to-r from-orange-300 to-amber-500 bg-clip-text text-transparent">
              Product Collection
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
            Explore our latest product images and discover inspiration
            from {country.name}.
          </p>

          {!loading && !error && (
            <div className="mx-auto mt-9 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-7 py-4 shadow-xl backdrop-blur-xl">
              <span className="text-2xl font-black text-orange-400">
                {images.length}
              </span>
              <span className="text-sm font-semibold text-gray-300">
                Product Images
              </span>
            </div>
          )}
        </div>
      </section>

      {/* GALLERY */}
      <section className="relative border-t border-white/[0.06] bg-white/[0.015] px-5 py-16 sm:py-20">
        <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-orange-500/[0.06] blur-[100px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-400">
                Discover Collection
              </p>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                Latest Products
              </h2>
            </div>
            {!loading && !error && (
              <p className="text-sm text-gray-500">
                Showing {images.length} images
              </p>
            )}
          </div>

          {loading && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] py-24 text-center text-gray-400 backdrop-blur-xl">
              <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-orange-400" />
              Loading product images...
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-8 text-center text-red-300 backdrop-blur-xl">
              Unable to load images: {error}
            </div>
          )}

          {!loading && !error && images.length === 0 && (
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] px-5 py-20 text-center shadow-xl backdrop-blur-2xl">
              <div className="text-5xl">📦</div>
              <p className="mt-6 text-2xl font-bold">
                No Products Available
              </p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-400">
                New product images will appear here when uploaded by the admin.
              </p>
            </div>
          )}

          {!loading && !error && images.length > 0 && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] shadow-xl shadow-black/10 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-orange-400/40 hover:shadow-orange-500/10"
                >
                  <button
                    onClick={() => setSelectedImage(image.image_url)}
                    className="relative block w-full overflow-hidden bg-white/[0.04]"
                    title="Preview image"
                  >
                    <img
                      src={image.image_url}
                      alt="Product"
                      loading="lazy"
                      className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-sm font-bold text-white opacity-0 backdrop-blur-0 transition group-hover:bg-black/30 group-hover:opacity-100 group-hover:backdrop-blur-[2px]">
                      View Preview ↗
                    </span>
                  </button>

                  <div className="flex items-center justify-between gap-3 p-4">
                    <span className="text-sm font-semibold text-gray-300">
                      Product {index + 1}
                    </span>

                    <div className="flex gap-2">
                      <button
                        onClick={() => copyLink(image.image_url)}
                        title="Copy image link"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.07] text-lg transition hover:border-orange-400/40 hover:bg-orange-500"
                      >
                        🔗
                      </button>

                      <button
                        onClick={() => downloadImage(image.image_url, index)}
                        title="Download image"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-500 text-lg text-white transition hover:bg-orange-400"
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* IMAGE PREVIEW */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xl sm:p-6"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative w-full max-w-5xl rounded-3xl border border-white/15 bg-[#101b2d]/90 p-3 shadow-2xl backdrop-blur-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -right-2 -top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-orange-500 text-2xl font-bold text-white shadow-xl transition hover:bg-orange-400"
              aria-label="Close preview"
            >
              ×
            </button>

            <img
              src={selectedImage}
              alt="Product preview"
              className="max-h-[70vh] w-full rounded-2xl object-contain"
            />

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => copyLink(selectedImage)}
                className="rounded-xl border border-white/15 bg-white/[0.08] px-6 py-3 font-bold text-white transition hover:border-orange-400/40 hover:bg-white/[0.13]"
              >
                🔗 Copy Image Link
              </button>

              <button
                onClick={() => downloadImage(selectedImage, 0)}
                className="rounded-xl bg-orange-500 px-6 py-3 font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-400"
              >
                Download Image ↓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION */}
      {message && (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl border border-orange-400/30 bg-[#101b2d]/95 px-6 py-4 text-center text-sm font-bold text-white shadow-2xl backdrop-blur-2xl">
          {message}
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#060c16] px-5 py-10 text-center">
        <p className="text-lg font-black">
          GLOBAL <span className="text-orange-400">PRODUCT HUB</span>
        </p>

        <p className="mt-3 text-sm text-gray-500">
          Explore Products Around the World.
        </p>

        <p className="mt-5 text-sm font-semibold text-orange-400">
          Founded & Developed by Wajid
        </p>
      </footer>
    </main>
  );
}

export default function CountryPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#080f1d] p-10 text-center text-white">
          Loading country gallery...
        </main>
      }
    >
      <CountryGallery />
    </Suspense>
  );
}
