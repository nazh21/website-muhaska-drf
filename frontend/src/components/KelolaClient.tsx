"use client";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  Inbox,
  Loader2,
  LogOut,
  MailOpen,
  Newspaper,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";

import {
  authFetch,
  clearAuthSession,
  getStoredAccessToken,
  getStoredUsername,
} from "@/lib/auth";
import { resolveMediaUrl } from "@/lib/config";
import { formatTanggalIndonesia, formatTanggalJamWib } from "@/lib/format";
import type { Berita, Pesan, StaffUser } from "@/lib/types";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

function toLocalDatetimeInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function KelolaClient() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [staffUser, setStaffUser] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"berita" | "pesan">("berita");

  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [pesanList, setPesanList] = useState<Pesan[]>([]);
  const [loadedAtMs, setLoadedAtMs] = useState<number>(0);
  const [loadingData, setLoadingData] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  // Modal/Panel Editor Berita
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [slug, setSlug] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [isi, setIsi] = useState("");
  const [tanggalTerbit, setTanggalTerbit] = useState(() => toLocalDatetimeInput());
  const [statusTerbit, setStatusTerbit] = useState<"draf" | "terbit">("draf");
  const [gambarFile, setGambarFile] = useState<File | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [savingBerita, setSavingBerita] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [markingId, setMarkingId] = useState<number | null>(null);

  const handleAuthFailure = useCallback(
    (expired = false) => {
      clearAuthSession();
      router.replace(expired ? "/masuk?expired=1" : "/masuk");
    },
    [router]
  );

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    setBannerError(null);
    try {
      const [beritaRes, pesanRes] = await Promise.all([
        authFetch("/api/kelola/berita/"),
        authFetch("/api/kelola/pesan/"),
      ]);
      if (!beritaRes.ok || !pesanRes.ok) {
        setBannerError("Gagal memuat daftar berita atau pesan masuk.");
        return;
      }
      const beritaJson = (await beritaRes.json()) as Berita[];
      const pesanJson = (await pesanRes.json()) as Pesan[];
      setBeritaList(beritaJson);
      setPesanList(pesanJson);
      setLoadedAtMs(Date.now());
    } catch (err) {
      if (err instanceof Error && (err.message === "AUTH_EXPIRED" || err.message === "AUTH_REQUIRED")) {
        handleAuthFailure(err.message === "AUTH_EXPIRED");
        return;
      }
      setBannerError("Tidak dapat terhubung ke server API.");
    } finally {
      setLoadingData(false);
    }
  }, [handleAuthFailure]);

  useEffect(() => {
    const token = getStoredAccessToken();
    if (!token) {
      router.replace("/masuk");
      return;
    }

    authFetch("/api/auth/me/")
      .then(async (res) => {
        if (!res.ok) {
          handleAuthFailure(true);
          return;
        }
        const me = (await res.json()) as StaffUser;
        setStaffUser(me.username || getStoredUsername() || "Pengurus");
        setCheckingAuth(false);
        await loadDashboardData();
      })
      .catch(() => {
        handleAuthFailure(true);
      });
  }, [handleAuthFailure, loadDashboardData, router]);

  const openCreateEditor = () => {
    setEditingId(null);
    setJudul("");
    setSlug("");
    setRingkasan("");
    setIsi("");
    setTanggalTerbit(toLocalDatetimeInput());
    setStatusTerbit("draf");
    setGambarFile(null);
    setExistingImageUrl(null);
    setFormErrors({});
    setEditorOpen(true);
    setBannerSuccess(null);
  };

  const openEditEditor = (post: Berita) => {
    setEditingId(post.id);
    setJudul(post.judul);
    setSlug(post.slug);
    setRingkasan(post.ringkasan);
    setIsi(post.isi);
    setTanggalTerbit(toLocalDatetimeInput(post.tanggal_terbit));
    setStatusTerbit(post.status_terbit);
    setGambarFile(null);
    setExistingImageUrl(resolveMediaUrl(post.gambar_sampul));
    setFormErrors({});
    setEditorOpen(true);
    setBannerSuccess(null);
  };

  const handleSaveBerita = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormErrors({});
    setBannerError(null);
    setBannerSuccess(null);

    if (gambarFile && gambarFile.size > MAX_UPLOAD_BYTES) {
      setFormErrors({
        gambar_sampul: "Ukuran gambar maksimal 4 MB.",
      });
      return;
    }

    const fd = new FormData();
    fd.append("judul", judul.trim());
    if (slug.trim()) {
      fd.append("slug", slug.trim());
    }
    fd.append("ringkasan", ringkasan.trim());
    fd.append("isi", isi.trim());
    if (tanggalTerbit) {
      fd.append("tanggal_terbit", new Date(tanggalTerbit).toISOString());
    }
    fd.append("status_terbit", statusTerbit);
    if (gambarFile) {
      fd.append("gambar_sampul", gambarFile);
    }

    setSavingBerita(true);
    try {
      const target =
        editingId !== null
          ? `/api/kelola/berita/${editingId}/`
          : "/api/kelola/berita/";
      const method = editingId !== null ? "PATCH" : "POST";

      const res = await authFetch(target, {
        method,
        body: fd,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 400 && data && typeof data === "object") {
          const parsed: Record<string, string> = {};
          for (const [k, v] of Object.entries(data)) {
            if (Array.isArray(v) && v.length > 0) parsed[k] = String(v[0]);
            else if (typeof v === "string") parsed[k] = v;
          }
          setFormErrors(parsed);
        } else {
          setBannerError("Gagal menyimpan berita. Periksa kembali isian.");
        }
        return;
      }

      setEditorOpen(false);
      setBannerSuccess(
        editingId !== null
          ? "Berita berhasil diperbarui."
          : "Berita baru berhasil disimpan."
      );
      await loadDashboardData();
    } catch (err) {
      if (err instanceof Error && err.message === "AUTH_EXPIRED") {
        handleAuthFailure(true);
        return;
      }
      setBannerError("Koneksi ke API gagal saat menyimpan berita.");
    } finally {
      setSavingBerita(false);
    }
  };

  const handleDeleteBerita = async (id: number) => {
    setBannerError(null);
    setBannerSuccess(null);
    try {
      const res = await authFetch(`/api/kelola/berita/${id}/`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setBannerError("Gagal menghapus berita.");
        return;
      }
      setConfirmDeleteId(null);
      setBannerSuccess("Berita berhasil dihapus.");
      setBeritaList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      if (err instanceof Error && err.message === "AUTH_EXPIRED") {
        handleAuthFailure(true);
        return;
      }
      setBannerError("Gagal terhubung ke server saat menghapus berita.");
    }
  };

  const handleMarkAsRead = async (id: number, targetState: boolean) => {
    setMarkingId(id);
    setBannerError(null);
    try {
      const res = await authFetch(`/api/kelola/pesan/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sudah_dibaca: targetState }),
      });
      if (!res.ok) {
        setBannerError("Gagal memperbarui status pesan.");
        return;
      }
      const updated = (await res.json()) as Pesan;
      setPesanList((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    } catch (err) {
      if (err instanceof Error && err.message === "AUTH_EXPIRED") {
        handleAuthFailure(true);
        return;
      }
      setBannerError("Koneksi gagal saat menandai pesan.");
    } finally {
      setMarkingId(null);
    }
  };

  if (checkingAuth) {
    return (
      <div className="mx-auto flex max-w-4xl items-center justify-center gap-2.5 px-4 py-24 text-sm text-[#46594f]">
        <Loader2 className="h-5 w-5 animate-spin text-[#0b6b3a]" />
        Memeriksa sesi pengurus...
      </div>
    );
  }

  const unreadCount = pesanList.filter((m) => !m.sudah_dibaca).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dde5de] bg-white p-5 shadow-xs">
        <div>
          <span className="text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
            Dashboard Pengurus Sekolah
          </span>
          <h1 className="font-display text-2xl font-bold text-[#14221b]">
            Kelola Konten MUHASKA
          </h1>
          <p className="text-xs text-[#46594f]">
            Masuk sebagai <span className="font-semibold text-[#14221b]">{staffUser}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/berita"
            className="rounded-xl border border-[#dde5de] bg-[#faf8f2] px-4 py-2 text-sm font-semibold text-[#14221b] hover:border-[#0b6b3a]"
          >
            Lihat Halaman Publik
          </Link>
          <button
            type="button"
            onClick={() => handleAuthFailure(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </div>

      {/* Notifications */}
      {bannerSuccess && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0b6b3a]" />
          <span>{bannerSuccess}</span>
        </div>
      )}

      {bannerError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{bannerError}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dde5de] pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("berita")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "berita"
                ? "bg-[#074d29] text-white"
                : "border border-[#dde5de] bg-white text-[#35463d] hover:bg-[#f3f6f4]"
            }`}
          >
            <Newspaper className="h-4 w-4" />
            Daftar Berita ({beritaList.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("pesan")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "pesan"
                ? "bg-[#074d29] text-white"
                : "border border-[#dde5de] bg-white text-[#35463d] hover:bg-[#f3f6f4]"
            }`}
          >
            <Inbox className="h-4 w-4" />
            Pesan Masuk ({pesanList.length})
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#e9c46a] px-2 py-0.5 text-xs font-bold text-[#074d29]">
                {unreadCount} baru
              </span>
            )}
          </button>
        </div>

        {activeTab === "berita" && (
          <button
            type="button"
            onClick={openCreateEditor}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0b6b3a] px-4 py-2 text-sm font-semibold text-white hover:bg-[#074d29]"
          >
            <Plus className="h-4 w-4" />
            Tambah Berita Baru
          </button>
        )}
      </div>

      {/* Editor Modal / Panel */}
      {editorOpen && (
        <section className="rounded-2xl border-2 border-[#0b6b3a]/30 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between border-b border-[#dde5de] pb-3">
            <h2 className="font-display text-xl font-bold text-[#14221b]">
              {editingId !== null ? "Edit Artikel Berita" : "Tambah Berita Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-lg p-1.5 text-[#46594f] hover:bg-[#f3f6f4]"
              aria-label="Tutup form berita"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSaveBerita} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-judul"
                  className="mb-1 block text-sm font-semibold text-[#14221b]"
                >
                  Judul Berita <span className="text-red-600">*</span>
                </label>
                <input
                  id="edit-judul"
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#dde5de] px-3.5 py-2 text-sm focus:border-[#0b6b3a] focus:outline-none"
                />
                {formErrors.judul && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.judul}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="edit-slug"
                  className="mb-1 block text-sm font-semibold text-[#14221b]"
                >
                  Slug URL <span className="text-xs font-normal text-[#46594f]">(opsional, otomatis jika kosong)</span>
                </label>
                <input
                  id="edit-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="otomatis-dari-judul"
                  className="w-full rounded-xl border border-[#dde5de] px-3.5 py-2 text-sm focus:border-[#0b6b3a] focus:outline-none"
                />
                {formErrors.slug && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.slug}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-ringkasan"
                className="mb-1 block text-sm font-semibold text-[#14221b]"
              >
                Ringkasan Singkat <span className="text-red-600">*</span>
              </label>
              <textarea
                id="edit-ringkasan"
                rows={2}
                value={ringkasan}
                onChange={(e) => setRingkasan(e.target.value)}
                required
                className="w-full rounded-xl border border-[#dde5de] px-3.5 py-2 text-sm focus:border-[#0b6b3a] focus:outline-none"
              />
              {formErrors.ringkasan && (
                <p className="mt-1 text-xs text-red-600">{formErrors.ringkasan}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="edit-isi"
                className="mb-1 block text-sm font-semibold text-[#14221b]"
              >
                Isi Artikel Lengkap <span className="text-red-600">*</span>
              </label>
              <textarea
                id="edit-isi"
                rows={6}
                value={isi}
                onChange={(e) => setIsi(e.target.value)}
                required
                className="w-full rounded-xl border border-[#dde5de] px-3.5 py-2 text-sm focus:border-[#0b6b3a] focus:outline-none"
              />
              {formErrors.isi && (
                <p className="mt-1 text-xs text-red-600">{formErrors.isi}</p>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label
                  htmlFor="edit-status"
                  className="mb-1 block text-sm font-semibold text-[#14221b]"
                >
                  Status Publikasi
                </label>
                <select
                  id="edit-status"
                  value={statusTerbit}
                  onChange={(e) =>
                    setStatusTerbit(e.target.value as "draf" | "terbit")
                  }
                  className="w-full rounded-xl border border-[#dde5de] bg-white px-3.5 py-2 text-sm focus:border-[#0b6b3a] focus:outline-none"
                >
                  <option value="draf">Draf (Hanya Pengurus)</option>
                  <option value="terbit">Terbit (Publik)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-tanggal"
                  className="mb-1 block text-sm font-semibold text-[#14221b]"
                >
                  Tanggal & Jam Terbit
                </label>
                <input
                  id="edit-tanggal"
                  type="datetime-local"
                  value={tanggalTerbit}
                  onChange={(e) => setTanggalTerbit(e.target.value)}
                  className="w-full rounded-xl border border-[#dde5de] px-3.5 py-2 text-sm focus:border-[#0b6b3a] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-gambar"
                  className="mb-1 block text-sm font-semibold text-[#14221b]"
                >
                  Unggah Gambar Sampul (Maks 4 MB)
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#0b6b3a]/40 bg-[#faf8f2] px-3.5 py-2 text-sm text-[#074d29] hover:bg-[#ebf5ee]">
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {gambarFile
                      ? gambarFile.name
                      : existingImageUrl
                      ? "Ganti gambar sampul..."
                      : "Pilih file JPG/PNG..."}
                  </span>
                  <input
                    id="edit-gambar"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setGambarFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                {formErrors.gambar_sampul && (
                  <p className="mt-1 text-xs text-red-600">
                    {formErrors.gambar_sampul}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={savingBerita}
                className="inline-flex items-center gap-2 rounded-xl bg-[#074d29] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6b3a] disabled:opacity-60"
              >
                {savingBerita ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Berita"
                )}
              </button>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-xl border border-[#dde5de] px-4 py-2.5 text-sm font-semibold text-[#46594f] hover:bg-[#f3f6f4]"
              >
                Batal
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tab Content */}
      {loadingData ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#dde5de] bg-white py-16 text-sm text-[#46594f]">
          <Loader2 className="h-5 w-5 animate-spin text-[#0b6b3a]" />
          Memuat data dari server...
        </div>
      ) : activeTab === "berita" ? (
        <div className="overflow-hidden rounded-2xl border border-[#dde5de] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#dde5de] bg-[#faf8f2] text-xs font-bold tracking-wider text-[#46594f] uppercase">
                <tr>
                  <th className="px-4 py-3.5">Artikel</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Tanggal Terbit</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dde5de]">
                {beritaList.map((post) => {
                  const thumb = resolveMediaUrl(post.gambar_sampul);
                  const isFuture =
                    loadedAtMs > 0 &&
                    new Date(post.tanggal_terbit).getTime() > loadedAtMs;
                  return (
                    <tr key={post.id} className="hover:bg-[#faf8f2]/60">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={post.judul}
                              className="h-12 w-16 shrink-0 rounded-lg border border-[#dde5de] object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-[#ebf5ee] text-[10px] font-semibold text-[#074d29]">
                              No Foto
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-[#14221b] line-clamp-1">
                              {post.judul}
                            </p>
                            <p className="text-xs text-[#46594f]">
                              /berita/{post.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {post.status_terbit === "draf" ? (
                          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                            Draf
                          </span>
                        ) : isFuture ? (
                          <span className="inline-flex rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800">
                            Terjadwal
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                            Terbit
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-[#46594f]">
                        {formatTanggalIndonesia(post.tanggal_terbit)}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditEditor(post)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#dde5de] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#14221b] hover:border-[#0b6b3a]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Ubah
                          </button>

                          {confirmDeleteId === post.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeleteBerita(post.id)}
                                className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                              >
                                Konfirmasi Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-[#dde5de] px-2 py-1.5 text-xs text-[#46594f]"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(post.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Hapus
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : pesanList.length > 0 ? (
        <div className="space-y-4">
          {pesanList.map((msg) => (
            <article
              key={msg.id}
              className={`rounded-2xl border p-5 transition ${
                msg.sudah_dibaca
                  ? "border-[#dde5de] bg-white/80"
                  : "border-[#0b6b3a] bg-white shadow-xs"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {!msg.sudah_dibaca ? (
                      <span className="inline-flex rounded-full bg-[#e9c46a] px-2.5 py-0.5 text-xs font-bold text-[#074d29]">
                        Belum Dibaca
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ebf5ee] px-2.5 py-0.5 text-xs font-semibold text-[#0b6b3a]">
                        <MailOpen className="h-3 w-3" />
                        Sudah Dibaca
                      </span>
                    )}
                    <h3 className="font-display text-lg font-bold text-[#14221b]">
                      {msg.subjek}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-[#46594f]">
                    Dari <span className="font-semibold text-[#14221b]">{msg.nama}</span>{" "}
                    ({msg.email}) · {formatTanggalJamWib(msg.waktu_kirim)}
                  </p>
                </div>

                {!msg.sudah_dibaca && (
                  <button
                    type="button"
                    disabled={markingId === msg.id}
                    onClick={() => handleMarkAsRead(msg.id, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#074d29] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0b6b3a] disabled:opacity-60"
                  >
                    {markingId === msg.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Check className="h-3.5 w-3.5" />
                    )}
                    Tandai Sudah Dibaca
                  </button>
                )}
              </div>

              <p className="mt-3 rounded-xl bg-[#faf8f2] p-3.5 text-sm leading-relaxed whitespace-pre-line text-[#14221b]">
                {msg.pesan}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#dde5de] bg-white p-10 text-center text-sm text-[#46594f]">
          Belum ada pesan masuk dari pengunjung.
        </div>
      )}
    </div>
  );
}
