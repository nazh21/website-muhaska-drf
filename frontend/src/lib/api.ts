import { getServerApiBaseUrl, resolveMediaUrl } from "@/lib/config";
import type {
  Agenda,
  Berita,
  Layanan,
  PaginatedResponse,
  Pengurus,
  Profil,
  Tautan,
} from "@/lib/types";

export class ApiFetchError extends Error {
  status: number;
  constructor(message: string, status = 503) {
    super(message);
    this.name = "ApiFetchError";
    this.status = status;
  }
}

async function serverFetchJson<T>(path: string): Promise<T> {
  const baseUrl = getServerApiBaseUrl();
  let response: Response;

  try {
    response = await fetch(`${baseUrl}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new ApiFetchError(
      "Server API sedang tidak dapat dijangkau. Pastikan layanan backend berjalan.",
      503
    );
  }

  if (!response.ok) {
    throw new ApiFetchError(
      `Gagal memuat data dari server (${response.status}).`,
      response.status
    );
  }

  return (await response.json()) as T;
}

export async function fetchProfil(): Promise<Profil | null> {
  try {
    const data = await serverFetchJson<Profil>("/api/profil/");
    return {
      ...data,
      gambar_utama: resolveMediaUrl(data.gambar_utama),
    };
  } catch (err) {
    if (err instanceof ApiFetchError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function fetchProfilSafe(): Promise<Profil | null> {
  try {
    return await fetchProfil();
  } catch {
    return null;
  }
}

export async function fetchPengurus(): Promise<Pengurus[]> {
  const rows = await serverFetchJson<Pengurus[]>("/api/pengurus/");
  return rows.map((row) => ({ ...row, foto: resolveMediaUrl(row.foto) }));
}

export async function fetchLayananList(): Promise<Layanan[]> {
  const rows = await serverFetchJson<Layanan[]>("/api/layanan/");
  return rows.map((row) => ({ ...row, gambar: resolveMediaUrl(row.gambar) }));
}

export async function fetchLayananDetail(slug: string): Promise<Layanan | null> {
  try {
    const row = await serverFetchJson<Layanan>(
      `/api/layanan/${encodeURIComponent(slug)}/`
    );
    return { ...row, gambar: resolveMediaUrl(row.gambar) };
  } catch (err) {
    if (err instanceof ApiFetchError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function fetchBeritaPage(
  page = 1,
  search = ""
): Promise<PaginatedResponse<Berita>> {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (search.trim()) params.set("search", search.trim());
  const qs = params.toString();
  const data = await serverFetchJson<PaginatedResponse<Berita>>(
    `/api/berita/${qs ? `?${qs}` : ""}`
  );
  return {
    ...data,
    results: data.results.map((item) => ({
      ...item,
      gambar_sampul: resolveMediaUrl(item.gambar_sampul),
    })),
  };
}

export async function fetchBeritaDetail(slug: string): Promise<Berita | null> {
  try {
    const item = await serverFetchJson<Berita>(
      `/api/berita/${encodeURIComponent(slug)}/`
    );
    return { ...item, gambar_sampul: resolveMediaUrl(item.gambar_sampul) };
  } catch (err) {
    if (err instanceof ApiFetchError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function fetchAgenda(
  waktu: "akan-datang" | "selesai"
): Promise<Agenda[]> {
  return serverFetchJson<Agenda[]>(`/api/agenda/?waktu=${waktu}`);
}

export async function fetchTautanSafe(): Promise<Tautan[]> {
  try {
    return await serverFetchJson<Tautan[]>("/api/tautan/");
  } catch {
    return [];
  }
}
