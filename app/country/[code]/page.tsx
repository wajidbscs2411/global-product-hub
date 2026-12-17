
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
    let active = true;

    async function loadImages() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("products")
        .select("id, image_url, sort_order")
        .eq("country", code)
        .order("sort_order", { ascending: true });

      if (!active) return;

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

    return () => {
      active = false;
    };
  }, [code]);

  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedImage(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedImage]);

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
            <span className="mt-2 block bg-gradient-to-r from-orange-300 to-amber-500 bg-clip-text text-transparent">
              Product Collection
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
            Explore our latest product images and discover inspiration from{" "}
            {country.name}.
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
      <section className="relative border-t border-white/[0.06] bg-white/[0.015] px-3 py-12 sm:px-5 sm:py-20">
        <div className="pointer-events-none absolute right-0 top-20 h-72 w-72 rounded-full bg-orange-500/[0.06] blur-[100px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end sm:mb-10">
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
            <div
              className="grid w-full gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
              style={{
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              }}
            >
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="group min-w-0 overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] shadow-xl shadow-black/10 backdrop-blur-xl transition duration-300 hover:border-orange-400/40 sm:rounded-2xl sm:hover:-translate-y-2"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedImage(image.image_url)}
                    className="relative block aspect-square w-full cursor-zoom-in overflow-hidden bg-white/[0.04] focus:outline-none focus:ring-2 focus:ring-orange-400"
                    title="Preview image"
                    aria-label={`View product ${index + 1}`}
                  >
                    <img
                      src={image.image_url}
                      alt={`Product ${index + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-xs font-bold text-white opacity-100 transition sm:bg-black/0 sm:text-sm sm:opacity-0 sm:group-hover:bg-black/30 sm:group-hover:opacity-100">
                      View Preview ↗
                    </span>
                  </button>

                  <div className="flex min-w-0 items-center justify-between gap-1.5 p-2 sm:gap-3 sm:p-4">
                    <span className="truncate text-xs font-semibold text-gray-300 sm:text-sm">
                      Product {index + 1}
                    </span>

                    <div className="flex shrink-0 gap-1 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => copyLink(image.image_url)}
                        title="Copy image link"
                        aria-label="Copy image link"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.07] text-sm transition hover:border-orange-400/40 hover:bg-orange-500 sm:h-10 sm:w-10 sm:text-lg"
                      >
                        🔗
                      </button>

                      <button
                        type="button"
                        onClick={() => downloadImage(image.image_url, index)}
                        title="Download image"
                        aria-label="Download image"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-orange-400/20 bg-orange-500 text-base text-white transition hover:bg-orange-400 sm:h-10 sm:w-10 sm:text-lg"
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
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 backdrop-blur-xl sm:p-6"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Product image preview"
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-4 top-4 z-[102] flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-orange-500 text-3xl font-bold text-white shadow-xl"
            aria-label="Close preview"
          >
            ×
          </button>

          <div
            className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col items-center overflow-y-auto rounded-2xl border border-white/15 bg-[#101b2d] p-3 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt="Product preview"
              className="max-h-[68dvh] w-full rounded-xl object-contain"
            />

            <div className="mt-4 flex w-full flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => copyLink(selectedImage)}
                className="rounded-xl border border-white/15 bg-white/[0.08] px-5 py-3 text-sm font-bold text-white transition hover:bg-white/[0.15]"
              >
                🔗 Copy Image Link
              </button>

              <button
                type="button"
                onClick={() =>
                  downloadImage(
                    selectedImage,
                    images.findIndex((item) => item.image_url === selectedImage)
                  )
                }
                className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-400"
              >
                Download Image ↓
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION */}
      {message && (
        <div className="fixed bottom-5 left-1/2 z-[120] w-max max-w-[90%] -translate-x-1/2 rounded-xl border border-orange-400/30 bg-[#101b2d] px-5 py-3 text-center text-sm font-bold text-white shadow-2xl">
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
          Founded &amp; Developed by Wajid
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
