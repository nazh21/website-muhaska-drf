function cleanBaseUrl(value: string | undefined): string {
  return (value ?? "").trim().replace(/\/+$/, "");
}

/**
 * URL dasar API untuk diakses oleh browser (Client Components).
 * Wajib berasal dari NEXT_PUBLIC_API_URL tanpa hardcode URL di kode sumber.
 */
export function getPublicApiBaseUrl(): string {
  const url = cleanBaseUrl(process.env.NEXT_PUBLIC_API_URL);
  if (!url) {
    throw new Error(
      "Environment variable NEXT_PUBLIC_API_URL belum disetel pada aplikasi frontend."
    );
  }
  return url;
}

/**
 * URL dasar API untuk Server Components Next.js.
 * Memakai API_INTERNAL_URL di dalam jaringan Docker jika tersedia, atau fallback ke NEXT_PUBLIC_API_URL.
 */
export function getServerApiBaseUrl(): string {
  const internalUrl = cleanBaseUrl(process.env.API_INTERNAL_URL);
  if (internalUrl) {
    return internalUrl;
  }
  return getPublicApiBaseUrl();
}

/**
 * Ubah origin internal Docker (mis. http://api:8000) menjadi origin publik (NEXT_PUBLIC_API_URL)
 * agar tag <img> di browser pengguna selalu dapat memuat gambar dari API maupun Object Storage.
 */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const internalBase = cleanBaseUrl(process.env.API_INTERNAL_URL);
  const publicBase = cleanBaseUrl(process.env.NEXT_PUBLIC_API_URL);

  if (internalBase && publicBase && trimmed.startsWith(internalBase)) {
    return `${publicBase}${trimmed.slice(internalBase.length)}`;
  }

  return trimmed;
}
