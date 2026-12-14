"use client";

import { ChangeEvent, useState } from "react";

interface GalleryUploadProps {
  item?: {
    id: number;
    title: string;
    category: string;
    description: string;
    isFeatured: boolean;
    isActive: boolean;
  } | null;
  onClose: () => void;
  onSuccess: () => void;
  onPartialSuccess: () => void;
}

interface UploadResult {
  name: string;
  success: boolean;
  error?: string;
}

const MAX_BATCH_FILES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://inshongore-decor-api.onrender.com";

function getResponseMessage(data: unknown): string | undefined {
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return undefined;
}

function sendGalleryRequest(
  url: string,
  method: "POST" | "PATCH",
  formData: FormData,
  onProgress: (progress: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open(method, url);
    request.withCredentials = true;

    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    request.addEventListener("load", () => {
      let data: unknown;

      try {
        data = JSON.parse(request.responseText);
      } catch {
        reject(new Error("The server returned an invalid response."));
        return;
      }

      if (request.status < 200 || request.status >= 300) {
        reject(
          new Error(
            getResponseMessage(data) ?? "Failed to save gallery image"
          )
        );
        return;
      }

      resolve();
    });

    request.addEventListener("error", () => {
      reject(new Error("Network error while uploading the image."));
    });

    request.addEventListener("abort", () => {
      reject(new Error("Image upload was canceled."));
    });

    request.send(formData);
  });
}

export default function GalleryUpload({
  item,
  onClose,
  onSuccess,
  onPartialSuccess,
}: GalleryUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const file = files[0] ?? null;

  const [title, setTitle] =
    useState(item?.title ?? "");

  const [description, setDescription] =
    useState(item?.description ?? "");

  const [category, setCategory] =
    useState(item?.category ?? "");

  const [isFeatured, setIsFeatured] =
    useState(item?.isFeatured ?? false);

  const [isActive, setIsActive] =
    useState(item?.isActive ?? true);

  const [loading, setLoading] =
    useState(false);

  const [uploadProgress, setUploadProgress] =
    useState<number | null>(null);

  const [error, setError] =
    useState("");

  const [uploadResults, setUploadResults] =
    useState<UploadResult[]>([]);

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (selectedFiles.length === 0) {
      setFiles([]);
      return;
    }

    if (!item && selectedFiles.length > MAX_BATCH_FILES) {
      setError(`Choose no more than ${MAX_BATCH_FILES} photos per batch.`);
      setFiles([]);
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    const invalidType = selectedFiles.find((selectedFile) => !allowedTypes.includes(selectedFile.type));
    if (invalidType) {
      setError(`${invalidType.name}: only JPG, PNG, and WEBP images are allowed.`);
      setFiles([]);
      event.target.value = "";

      return;
    }

    const oversizedFile = selectedFiles.find((selectedFile) => selectedFile.size > MAX_FILE_SIZE);
    if (oversizedFile) {
      setError(`${oversizedFile.name}: each photo must be 5MB or smaller.`);
      setFiles([]);
      event.target.value = "";

      return;
    }

    const emptyFile = selectedFiles.find((selectedFile) => selectedFile.size === 0);
    if (emptyFile) {
      setError(`${emptyFile.name}: the selected photo is empty.`);
      setFiles([]);
      event.target.value = "";
      return;
    }

    setError("");
    setUploadResults([]);
    setFiles(item ? selectedFiles.slice(0, 1) : selectedFiles);
  }

  async function handleSubmit() {
    if (!item && files.length === 0) {
      setError("Please select at least one photo.");
      return;
    }

    if ((item || files.length === 1) && !title.trim()) {
      setError("Please enter a project title.");
      return;
    }

    if (!category) {
      setError("Please select a category.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setUploadProgress(file ? 0 : null);

      if (item) {
        const formData = new FormData();
        formData.append("title", title.trim());
        formData.append("description", description.trim());
        formData.append("category", category.trim());
        formData.append("is_featured", String(isFeatured));
        formData.append("is_active", String(isActive));

        if (file) {
          formData.append("image", file);
        }

        await sendGalleryRequest(
          `${API_URL}/api/gallery/${item.id}`,
          "PATCH",
          formData,
          setUploadProgress
        );
      } else {
        const totalBytes = files.reduce((sum, selectedFile) => sum + selectedFile.size, 0);
        const transferredBytes = files.map(() => 0);
        const results: UploadResult[] = new Array(files.length);
        let nextIndex = 0;

        const uploadOne = async (index: number) => {
          const selectedFile = files[index];
          const fileTitle = selectedFile.name
            .replace(/\.[^.]+$/, "")
            .replace(/[._-]+/g, " ")
            .trim();
          const formData = new FormData();
          formData.append("image", selectedFile);
          formData.append(
            "title",
            files.length > 1
              ? [title.trim(), fileTitle].filter(Boolean).join(" - ")
              : title.trim()
          );
          formData.append("description", description.trim());
          formData.append("category", category);
          formData.append("is_featured", String(isFeatured));

          try {
            await sendGalleryRequest(
              `${API_URL}/api/gallery`,
              "POST",
              formData,
              (progress) => {
                transferredBytes[index] = selectedFile.size * progress / 100;
                setUploadProgress(Math.round(
                  transferredBytes.reduce((sum, bytes) => sum + bytes, 0) / totalBytes * 100
                ));
              }
            );
            transferredBytes[index] = selectedFile.size;
            setUploadProgress(Math.round(
              transferredBytes.reduce((sum, bytes) => sum + bytes, 0) / totalBytes * 100
            ));
            results[index] = { name: selectedFile.name, success: true };
          } catch (uploadError) {
            results[index] = {
              name: selectedFile.name,
              success: false,
              error: uploadError instanceof Error ? uploadError.message : "Upload failed",
            };
          }
        };

        const worker = async () => {
          while (nextIndex < files.length) {
            const index = nextIndex++;
            await uploadOne(index);
          }
        };

        await Promise.all(
          Array.from({ length: Math.min(3, files.length) }, () => worker())
        );

        setUploadResults(results);
        const failedFiles = results
          .map((result, index) => result.success ? null : files[index])
          .filter((failedFile): failedFile is File => failedFile !== null);

        if (failedFiles.length > 0) {
          const successCount = files.length - failedFiles.length;
          setFiles(failedFiles);
          setError(`${successCount} of ${results.length} photos uploaded. Retry the failed photos below.`);
          onPartialSuccess();
          return;
        }
      }

      /*
       * The backend has successfully:
       *
       * Each photo is uploaded to Supabase Storage and gets its own gallery
       * record in PostgreSQL before the gallery view is refreshed.
       *
       * Refresh the gallery page.
       */
      onSuccess();
    } catch (error) {
      console.error(
        "Gallery upload error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to upload image"
      );
    } finally {
      setLoading(false);
      setUploadProgress(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-6">
      <div className="my-2 flex max-h-[calc(100dvh-1rem)] w-full max-w-lg flex-col overflow-hidden border border-white/10 bg-[#111111] text-white shadow-2xl sm:my-0 sm:max-h-[calc(100dvh-3rem)]">

        {/* HEADER */}
        <div className="flex shrink-0 items-start justify-between border-b border-white/10 px-5 py-5 sm:px-8 sm:py-6">
          <div>
            <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-[#D4AF37]">
              Gallery content
            </p>

            <h2 className="text-xl font-medium sm:text-2xl">
              {item ? "Edit Gallery Image" : "Add Gallery Image"}
            </h2>

            <p className="mt-1 text-xs leading-5 text-white/45 sm:text-sm sm:leading-6">
              {item
                ? "Update the project details in your gallery."
                : "Select several photos and upload them together."}
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            className="ml-4 text-2xl leading-none text-white/35 transition hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* CONTENT */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
          <div className="space-y-4 sm:space-y-5">

            {/* ERROR */}
            {error && (
              <div role="alert" className="border border-red-500/20 bg-red-500/10 px-4 py-3">
                <p className="text-xs text-red-400">
                  {error}
                </p>
              </div>
            )}

            {uploadResults.length > 0 && (
              <ul role="status" aria-label="Photo upload results" className="max-h-36 space-y-2 overflow-y-auto border border-white/10 bg-white/[0.03] p-3">
                {uploadResults.map((result) => (
                  <li key={result.name} className="flex flex-wrap items-start justify-between gap-2 text-xs">
                    <span className="max-w-[70%] break-all text-white/70">{result.name}</span>
                    <span className={result.success ? "text-emerald-300" : "text-red-300"}>
                      {result.success ? "Uploaded" : result.error ?? "Failed"}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {uploadProgress !== null && (
              <div
                className="border border-white/10 bg-white/[0.03] px-4 py-3"
                role="status"
                aria-live="polite"
              >
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="text-white/70">
                    {uploadProgress === 100
                      ? "Finishing uploads..."
                      : files.length > 1 ? `Uploading photos (${files.length} selected)...` : "Uploading image..."}
                  </span>
                  <span className="tabular-nums text-[#D4AF37]">
                    {uploadProgress}%
                  </span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-white/10"
                  role="progressbar"
                  aria-label="Photo upload progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={uploadProgress}
                >
                  <div
                    className="h-full rounded-full bg-[#D4AF37] transition-[width] duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* IMAGE */}
            {!item && <div>
              <label className="mb-2 block text-[10px] uppercase tracking-[0.18em] text-white/65">
                Photos
              </label>

              <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-white/20 bg-white/[0.02] px-6 py-8 text-center transition hover:border-[#D4AF37] hover:bg-[#D4AF37]/5 sm:py-10">

                <span className="text-2xl text-[#D4AF37]">
                  ↑
                </span>

                <span className="mt-3 max-w-full truncate text-sm font-medium text-white/85">
                  {files.length > 1
                    ? `${files.length} photos selected`
                    : file?.name ?? "Choose one or more photos"}
                </span>

                <span className="mt-1 text-xs text-white/35">
                  JPG, PNG or WEBP • Max 5MB
                </span>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={handleFileChange}
                  disabled={loading}
                  className="hidden"
                />
              </label>
              {files.length > 0 && (
                <ul aria-label="Selected photos" className="mt-3 max-h-36 space-y-2 overflow-y-auto">
                  {files.map((selectedFile, index) => (
                    <li key={`${selectedFile.name}-${selectedFile.lastModified}`} className="flex items-center justify-between gap-3 border border-white/10 bg-white/[0.03] px-3 py-2 text-xs">
                      <span className="min-w-0 truncate text-white/65">
                        {selectedFile.name} <span className="text-white/35">({(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                      </span>
                      <button type="button" onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} disabled={loading} className="min-h-9 shrink-0 px-2 text-[10px] uppercase tracking-[0.12em] text-red-300 hover:text-red-100 disabled:opacity-40" aria-label={`Remove ${selectedFile.name}`}>Remove</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>}

            {item && (
              <div>
                <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/40">
                  Replace Image
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={loading}
                  className="w-full border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-white/60 file:mr-4 file:border-0 file:bg-[#D4AF37]/10 file:px-4 file:py-2 file:text-[10px] file:uppercase file:tracking-[0.12em] file:text-[#D4AF37]"
                />

                <p className="mt-2 text-[10px] text-white/25">
                  JPEG, PNG or WebP. Maximum 5MB.
                </p>
              </div>
            )}

            {/* TITLE */}
            <div>
              <label className="mb-2 block text-[10px] uppercase tracking-[0.18em] text-white/65">
                {!item && files.length > 1 ? "Title prefix (optional)" : "Project title"}
              </label>

              <input
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                placeholder={!item && files.length > 1 ? "Example: Elegant Garden Wedding" : "Elegant Garden Wedding"}
                disabled={loading}
                className="w-full rounded-none border border-white/15 border-l-[#D4AF37] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#D4AF37]"
              />
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="mb-2 block text-[10px] uppercase tracking-[0.18em] text-white/65">
                Description
              </label>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                placeholder="Describe this decoration project..."
                disabled={loading}
                rows={3}
                className="w-full resize-none rounded-none border border-white/15 border-l-[#D4AF37] bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#D4AF37]"
              />
            </div>

            {/* CATEGORY */}
            <div>
              <label className="mb-2 block text-[10px] uppercase tracking-[0.18em] text-white/65">
                Category
              </label>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(
                    event.target.value
                  )
                }
                disabled={loading}
                className="w-full rounded-none border border-white/15 border-l-[#D4AF37] bg-[#171717] px-4 py-3 text-sm text-white outline-none focus:border-[#D4AF37]"
              >
                <option value="">
                  Select category
                </option>

                <option value="Wedding">
                  Wedding
                </option>

                <option value="Birthday">
                  Birthday
                </option>

                <option value="Corporate">
                  Corporate
                </option>

                <option value="Traditional">
                  Traditional
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            {/* FEATURED */}
            <label className="flex cursor-pointer items-center gap-3 border border-white/10 bg-white/[0.02] px-4 py-3">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(event) =>
                  setIsFeatured(
                    event.target.checked
                  )
                }
                disabled={loading}
                className="h-4 w-4 accent-[#D4AF37]"
              />

              <div>
                <p className="text-xs font-medium text-white/80">
                  Featured project
                </p>

                <p className="mt-1 text-[10px] text-white/35">
                  Highlight this project on the
                  public gallery.
                </p>
              </div>
            </label>

            {item && (
              <label className="flex cursor-pointer items-center gap-3 border border-white/10 bg-white/[0.02] px-4 py-3">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) =>
                    setIsActive(event.target.checked)
                  }
                  disabled={loading}
                  className="h-4 w-4 accent-[#D4AF37]"
                />

                <div>
                  <p className="text-xs font-medium text-white/80">
                    Active project
                  </p>
                  <p className="mt-1 text-[10px] text-white/35">
                    Inactive projects are hidden from the public gallery.
                  </p>
                </div>
              </label>
            )}

            {/* ACTIONS */}
            <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:pt-6">

              <button
                onClick={onClose}
                disabled={loading}
                className="flex-1 border border-white/15 px-4 py-3 text-xs uppercase tracking-[0.16em] text-white/65 transition hover:border-[#D4AF37] hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                disabled={
                  (!item && !file) ||
                  ((item || files.length <= 1) && !title.trim()) ||
                  !category ||
                  loading
                }
                className="flex-1 border border-[#D4AF37] bg-[#D4AF37] px-4 py-3 text-xs uppercase tracking-[0.16em] text-black transition hover:bg-transparent hover:text-[#D4AF37] disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/10 disabled:text-white/30"
              >
                {loading
                  ? file
                    ? files.length > 1 ? `Uploading ${files.length} photos...` : "Uploading..."
                    : "Saving..."
                  : item
                    ? "Save Changes"
                    : files.length > 1 ? `Upload ${files.length} Photos` : "Upload Image"}
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
