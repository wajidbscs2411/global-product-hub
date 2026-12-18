
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase";

const ADMIN_UID = "c7a016b1-7d2f-4884-ab3d-f8850d6701a4";
const BATCH_SIZE = 10;

const countries = [
  { code: "usa", name: "🇺🇸 United States" },
  { code: "uk", name: "🇬🇧 United Kingdom" },
  { code: "canada", name: "🇨🇦 Canada" },
  { code: "germany", name: "🇩🇪 Germany" },
  { code: "france", name: "🇫🇷 France" },
  { code: "italy", name: "🇮🇹 Italy" },
  { code: "spain", name: "🇪🇸 Spain" },
];

type ProductImage = {
  id: number;
  country: string;
  image_url: string;
  storage_path: string;
  sort_order: number;
  file_hash?: string | null;
};

type DuplicateGroup = {
  hash: string;
  image: ProductImage;
  duplicates: ProductImage[];
  count: number;
};

async function getFileHash(file: Blob): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export default function AdminPage() {
  const router = useRouter();

  const [country, setCountry] = useState("usa");
  const [images, setImages] = useState<ProductImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [duplicateChecked, setDuplicateChecked] = useState(false);
  const [deletingDuplicates, setDeletingDuplicates] = useState<string | null>(null);

  useEffect(() => {
    async function checkAdmin() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user || data.user.id !== ADMIN_UID) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }

      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  useEffect(() => {
    if (!loading) {
      loadImages();
    }
  }, [country, loading]);

  async function loadImages() {
    setError("");
    setDuplicateGroups([]);
    setDuplicateChecked(false);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("country", country)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      return;
    }

    setImages((data || []) as ProductImage[]);
  }

  async function checkDuplicateImages() {
    if (images.length === 0) {
      setDuplicateGroups([]);
      setDuplicateChecked(true);
      setMessage("There are no images in this country to check.");
      return;
    }

    setCheckingDuplicates(true);
    setMessage("");
    setError("");
    setDuplicateGroups([]);
    setDuplicateChecked(false);

    try {
      const hashMap = new Map<
        string,
        { image: ProductImage; duplicates: ProductImage[] }
      >();

      const updatedHashes = new Map<number, string>();
      let processed = 0;

      for (let i = 0; i < images.length; i += BATCH_SIZE) {
        const batch = images.slice(i, i + BATCH_SIZE);

        const results = await Promise.all(
          batch.map(async (image) => {
            if (image.file_hash) {
              return {
                image,
                hash: image.file_hash,
              };
            }

            const { data: fileBlob, error: downloadError } =
              await supabase.storage
                .from("product-images")
                .download(image.storage_path);

            if (downloadError || !fileBlob) {
              throw new Error(
                `Could not read image #${image.id}: ${
                  downloadError?.message || "File not found"
                }`
              );
            }

            const hash = await getFileHash(fileBlob);

            const { error: updateError } = await supabase
              .from("products")
              .update({ file_hash: hash })
              .eq("id", image.id);

            if (updateError) {
              throw new Error(
                `Could not save hash for image #${image.id}: ${updateError.message}`
              );
            }

            return {
              image: { ...image, file_hash: hash },
              hash,
            };
          })
        );

        for (const result of results) {
          updatedHashes.set(result.image.id, result.hash);

          const existing = hashMap.get(result.hash);

          if (existing) {
            existing.duplicates.push(result.image);
          } else {
            hashMap.set(result.hash, {
              image: result.image,
              duplicates: [],
            });
          }
        }

        processed += batch.length;
      }

      const duplicates = Array.from(hashMap.entries())
        .filter(([, value]) => value.duplicates.length > 0)
        .map(([hash, value]) => ({
          hash,
          image: value.image,
          duplicates: value.duplicates,
          count: value.duplicates.length + 1,
        }))
        .sort((a, b) => b.count - a.count);

      setDuplicateGroups(duplicates);
      setDuplicateChecked(true);

      setImages((previous) =>
        previous.map((image) => ({
          ...image,
          file_hash:
            updatedHashes.get(image.id) ?? image.file_hash ?? null,
        }))
      );

      if (duplicates.length === 0) {
        setMessage(
          `Check complete: no exact duplicate images found among ${processed} images.`
        );
      } else {
        const repeatedCopies = duplicates.reduce(
          (total, group) => total + group.duplicates.length,
          0
        );

        setMessage(
          `Check complete: ${duplicates.length} duplicate group(s) found. ${repeatedCopies} extra copies can be deleted.`
        );
      }
    } catch (duplicateException) {
      setError(
        duplicateException instanceof Error
          ? duplicateException.message
          : "An unexpected error occurred while checking duplicates."
      );
    } finally {
      setCheckingDuplicates(false);
    }
  }

  async function uploadImages(files: FileList | null) {
    if (!files || files.length === 0) return;

    const selected = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );

    if (selected.length === 0) {
      setError("Please select valid image files.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const { data: firstImage, error: orderError } = await supabase
        .from("products")
        .select("sort_order")
        .eq("country", country)
        .order("sort_order", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (orderError) {
        setError(`Order check failed: ${orderError.message}`);
        return;
      }

      const startingSortOrder =
        (firstImage?.sort_order ?? 0) - selected.length;

      let successCount = 0;
      const uploadErrors: string[] = [];

      for (const file of selected) {
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
        const path = `${country}/${crypto.randomUUID()}-${safeName}`;

        const fileHash = await getFileHash(file);

        const { error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(path, file);

        if (uploadError) {
          uploadErrors.push(`Upload failed: ${uploadError.message}`);
          continue;
        }

        const { data: publicData } = supabase.storage
          .from("product-images")
          .getPublicUrl(path);

        const { error: insertError } = await supabase
          .from("products")
          .insert({
            country,
            image_url: publicData.publicUrl,
            storage_path: path,
            sort_order: startingSortOrder + successCount,
            file_hash: fileHash,
          });

        if (insertError) {
          await supabase.storage
            .from("product-images")
            .remove([path]);

          uploadErrors.push(`Database error: ${insertError.message}`);
          continue;
        }

        successCount++;
      }

      await loadImages();

      if (successCount > 0) {
        setMessage(
          `${successCount} new image(s) uploaded at the top successfully.`
        );
      }

      if (uploadErrors.length > 0) {
        setError(uploadErrors.join(" | "));
      }
    } catch (uploadException) {
      setError(
        uploadException instanceof Error
          ? uploadException.message
          : "An unexpected upload error occurred."
      );
    } finally {
      setUploading(false);
    }
  }

  async function deleteImage(image: ProductImage) {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this image?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: storageError } = await supabase.storage
      .from("product-images")
      .remove([image.storage_path]);

    if (storageError) {
      setError(`Storage error: ${storageError.message}`);
      return;
    }

    const { error: databaseError } = await supabase
      .from("products")
      .delete()
      .eq("id", image.id);

    if (databaseError) {
      setError(`Database error: ${databaseError.message}`);
      return;
    }

    setMessage("Image deleted successfully.");
    await loadImages();
  }

  async function deleteDuplicateImages(group: DuplicateGroup) {
    const duplicateImages = group.duplicates;

    if (duplicateImages.length === 0) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${duplicateImages.length} duplicate pictures? One original copy will be kept.`
    );

    if (!confirmed) return;

    setDeletingDuplicates(group.hash);
    setError("");
    setMessage("");

    try {
      const ids = duplicateImages.map((image) => image.id);
      const paths = duplicateImages.map((image) => image.storage_path);

      // Remove duplicate database records first.
      const { error: databaseError } = await supabase
        .from("products")
        .delete()
        .in("id", ids);

      if (databaseError) {
        throw new Error(`Database error: ${databaseError.message}`);
      }

      // Remove duplicate files from Supabase Storage.
      const { error: storageError } = await supabase.storage
        .from("product-images")
        .remove(paths);

      setDuplicateGroups((previous) =>
        previous.filter((item) => item.hash !== group.hash)
      );

      await loadImages();

      if (storageError) {
        setError(
          `Duplicate records deleted, but some storage files could not be removed: ${storageError.message}`
        );
      } else {
        setMessage(
          `${duplicateImages.length} duplicate picture(s) deleted successfully. One original copy was kept.`
        );
      }
    } catch (deleteException) {
      setError(
        deleteException instanceof Error
          ? deleteException.message
          : "Could not delete duplicate pictures."
      );
    } finally {
      setDeletingDuplicates(null);
    }
  }

  async function moveImage(index: number, direction: number) {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= images.length) return;

    const first = images[index];
    const second = images[newIndex];

    const { error: firstError } = await supabase
      .from("products")
      .update({ sort_order: second.sort_order })
      .eq("id", first.id);

    if (firstError) {
      setError(firstError.message);
      return;
    }

    const { error: secondError } = await supabase
      .from("products")
      .update({ sort_order: first.sort_order })
      .eq("id", second.id);

    if (secondError) {
      setError(secondError.message);
      await loadImages();
      return;
    }

    await loadImages();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080f1d] text-white">
        <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-8 py-6 text-center shadow-2xl backdrop-blur-2xl">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-white/10 border-t-orange-400" />
          <p className="font-semibold text-gray-300">
            Checking admin access...
          </p>
        </div>
      </main>
    );
  }

  const selectedCountry =
    countries.find((item) => item.code === country)?.name || country;

  return (
    <main className="min-h-screen overflow-hidden bg-[#080f1d] text-white">
      <div className="pointer-events-none fixed -right-40 top-20 h-96 w-96 rounded-full bg-orange-500/10 blur-[120px]" />
      <div className="pointer-events-none fixed -left-40 bottom-0 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]" />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b1424]/80 px-4 py-4 shadow-2xl backdrop-blur-2xl sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-black sm:text-2xl">
              GLOBAL <span className="text-orange-400">PRODUCT HUB</span>
            </h1>
            <p className="mt-1 text-[10px] text-gray-400 sm:text-xs">
              Premium Administration Panel
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              className="rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-gray-200 backdrop-blur-xl transition hover:border-orange-400/40 hover:bg-orange-500 sm:px-4 sm:text-sm"
            >
              <span className="hidden sm:inline">View Website</span>
              <span className="sm:hidden">Website ↗</span>
            </a>

            <button
              onClick={logout}
              className="rounded-xl border border-red-400/20 bg-red-500/15 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-500 hover:text-white sm:px-4 sm:text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <section className="mb-9">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-orange-300">
            <span className="h-2 w-2 rounded-full bg-green-400" />
            Control Center
          </div>

          <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
            Admin <span className="text-orange-400">Dashboard</span>
          </h2>

          <p className="mt-3 text-sm text-gray-400 sm:text-base">
            Manage your worldwide product image collections.
          </p>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] p-6 shadow-xl backdrop-blur-2xl transition hover:-translate-y-1 hover:border-orange-400/30">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-400">
                Total Countries
              </p>
              <span className="text-2xl">🌍</span>
            </div>
            <p className="mt-4 text-4xl font-black text-orange-400">07</p>
            <p className="mt-2 text-xs text-gray-500">
              Available global markets
            </p>
          </div>

          <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] p-6 shadow-xl backdrop-blur-2xl transition hover:-translate-y-1 hover:border-orange-400/30">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-400">
                Selected Country Images
              </p>
              <span className="text-2xl">🖼️</span>
            </div>
            <p className="mt-4 text-4xl font-black text-orange-400">
              {images.length}
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Images in current collection
            </p>
          </div>

          <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.09] to-white/[0.025] p-6 shadow-xl backdrop-blur-2xl transition hover:-translate-y-1 hover:border-orange-400/30">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-400">
                Selected Country
              </p>
              <span className="text-2xl">📍</span>
            </div>
            <p className="mt-4 text-xl font-black text-white sm:text-2xl">
              {selectedCountry}
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Current management location
            </p>
          </div>
        </section>

        <section className="mb-7 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] p-6 shadow-xl backdrop-blur-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-orange-400/20 bg-orange-500/10 text-xl">
              🌐
            </div>
            <div>
              <h3 className="text-lg font-black">Select Country</h3>
              <p className="mt-1 text-xs text-gray-400">
                Choose which collection you want to manage.
              </p>
            </div>
          </div>

          <select
            value={country}
            onChange={(event) => setCountry(event.target.value)}
            className="mt-6 w-full rounded-xl border border-white/10 bg-[#101b2d] px-4 py-4 text-sm font-semibold text-white outline-none transition focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/10 sm:max-w-md"
          >
            {countries.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </section>

        {/* DUPLICATE IMAGE CHECK */}
        <section className="mb-7 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] p-6 shadow-xl backdrop-blur-2xl sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
                Image Audit
              </p>
              <h3 className="mt-2 text-xl font-black">
                Check Duplicate Pictures
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Find identical image files in {selectedCountry}, even when their filenames are different.
                This check does not automatically delete uploads.
              </p>
            </div>

            <button
              onClick={checkDuplicateImages}
              disabled={checkingDuplicates || deletingDuplicates !== null || images.length === 0}
              className="shrink-0 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {checkingDuplicates ? "Checking pictures..." : "🔎 Check Duplicates"}
            </button>
          </div>

          {checkingDuplicates && (
            <p className="mt-4 text-sm text-orange-300">
              Checking {images.length} saved images in batches of {BATCH_SIZE}. Please wait...
            </p>
          )}

          {duplicateChecked && !checkingDuplicates && (
            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm font-bold text-gray-200">
                {duplicateGroups.length > 0
                  ? `${duplicateGroups.length} duplicate image group(s) found`
                  : "No exact duplicate images found"}
              </p>

              {duplicateGroups.length > 0 && (
                <p className="mt-1 text-xs text-gray-400">
                  Total extra copies:
                  {" "}
                  {duplicateGroups.reduce(
                    (total, group) => total + group.duplicates.length,
                    0
                  )}
                </p>
              )}
            </div>
          )}

          {duplicateGroups.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {duplicateGroups.map((group) => (
                <div
                  key={group.hash}
                  className="overflow-hidden rounded-xl border border-orange-400/20 bg-white/[0.04]"
                >
                  <img
                    src={group.image.image_url}
                    alt="Original product image"
                    className="h-48 w-full bg-white object-contain"
                    loading="lazy"
                  />

                  <div className="p-4">
                    <p className="text-sm font-bold text-gray-200">
                      Same picture uploaded {group.count} times
                    </p>

                    <p className="mt-2 text-xs text-green-400">
                      ✓ 1 original copy will be kept
                    </p>

                    <p className="mt-1 text-xs text-red-300">
                      {group.duplicates.length} duplicate copies can be deleted.
                    </p>

                    <button
                      onClick={() => deleteDuplicateImages(group)}
                      disabled={deletingDuplicates !== null}
                      className="mt-4 w-full rounded-xl border border-red-400/20 bg-red-500/15 px-4 py-3 text-sm font-bold text-red-300 transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingDuplicates === group.hash
                        ? "Deleting..."
                        : `Delete ${group.duplicates.length} Duplicates`}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* UPLOAD SECTION */}
        <section className="mb-7 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.025] p-6 shadow-xl backdrop-blur-2xl sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-orange-400/20 bg-orange-500/10 text-2xl">
                📤
              </div>

              <div>
                <h3 className="text-xl font-black">
                  Upload Product Images
                </h3>
                <p className="mt-2 text-sm text-gray-400">
                  Upload multiple images to {selectedCountry}.
                </p>
              </div>
            </div>

            <label
              className={`cursor-pointer rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-7 py-4 text-center text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-1 hover:shadow-orange-500/40 ${
                uploading ? "pointer-events-none opacity-60" : ""
              }`}
            >
              {uploading ? "Uploading..." : "+ Choose Images"}
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                className="hidden"
                onChange={(event) => {
                  uploadImages(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
          </div>

          <div className="mt-7 rounded-xl border border-dashed border-white/15 bg-white/[0.025] px-4 py-8 text-center">
            <p className="text-3xl">🖼️</p>
            <p className="mt-3 text-sm font-semibold text-gray-300">
              Select product images from your device
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Multiple image selection is supported.
            </p>
          </div>

          {message && (
            <p className="mt-5 rounded-xl border border-green-400/20 bg-green-500/10 p-4 text-sm font-semibold text-green-300">
              ✓ {message}
            </p>
          )}

          {error && (
            <p className="mt-5 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm font-semibold text-red-300">
              {error}
            </p>
          )}
        </section>

        {/* IMAGE GALLERY */}
        <section className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-5 shadow-2xl backdrop-blur-2xl sm:p-8">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
                Collection Manager
              </p>
              <h3 className="mt-2 text-2xl font-black">
                Saved Images
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                Manage, reorder and remove your product images.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <span className="text-xl font-black text-orange-400">
                {images.length}
              </span>
              <span className="text-xs text-gray-400">Images</span>
            </div>
          </div>

          {images.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-white/10 bg-white/[0.025] px-5 py-16 text-center">
              <p className="text-5xl">📸</p>
              <p className="mt-5 text-lg font-bold">
                No images uploaded
              </p>
              <p className="mt-2 text-sm text-gray-400">
                Choose images above to add products to this collection.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-lg transition duration-300 hover:-translate-y-1 hover:border-orange-400/40 hover:shadow-orange-500/10"
                >
                  <div className="relative overflow-hidden bg-white/[0.03]">
                    <img
                      src={image.image_url}
                      alt="Product"
                      loading="lazy"
                      className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <span className="absolute left-3 top-3 rounded-lg border border-white/15 bg-[#101b2d]/85 px-3 py-1.5 text-xs font-bold text-orange-300 backdrop-blur-xl">
                      #{index + 1}
                    </span>
                  </div>

                  <div className="p-4">
                    <p className="text-sm font-bold text-gray-200">
                      Product Image {index + 1}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => moveImage(index, -1)}
                        disabled={index === 0}
                        title="Move up"
                        className="rounded-lg border border-white/10 bg-white/[0.07] py-2.5 text-lg font-bold text-gray-200 transition hover:border-orange-400/40 hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ↑
                      </button>

                      <button
                        onClick={() => moveImage(index, 1)}
                        disabled={index === images.length - 1}
                        title="Move down"
                        className="rounded-lg border border-white/10 bg-white/[0.07] py-2.5 text-lg font-bold text-gray-200 transition hover:border-orange-400/40 hover:bg-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        ↓
                      </button>

                      <button
                        onClick={() => deleteImage(image)}
                        title="Delete image"
                        className="rounded-lg border border-red-400/15 bg-red-500/10 py-2.5 text-xs font-bold text-red-300 transition hover:bg-red-500 hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="mt-10 border-t border-white/10 py-8 text-center">
          <p className="text-sm font-semibold text-orange-400">
            Founded & Developed by Wajid
          </p>
          <p className="mt-2 text-xs text-gray-600">
            Global Product Hub · Administration Panel
          </p>
        </footer>
      </div>
    </main>
  );
}
