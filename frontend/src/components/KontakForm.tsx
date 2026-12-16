"use client";

import { CheckCircle2, Loader2, Send, AlertCircle } from "lucide-react";
import { FormEvent, useState } from "react";

import { getPublicApiBaseUrl } from "@/lib/config";

type FieldErrors = Partial<Record<"nama" | "email" | "subjek" | "pesan", string>>;

const INITIAL_FORM = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

export default function KontakForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setGeneralError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const baseUrl = getPublicApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/pesan/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 201) {
        setForm(INITIAL_FORM);
        setSuccessMsg(
          "Terima kasih! Pesan Anda telah diterima oleh sekretariat SMA Muhammadiyah 2 Surakarta."
        );
        return;
      }

      if (res.status === 400 && data && typeof data === "object") {
        const nextErrors: FieldErrors = {};
        for (const key of ["nama", "email", "subjek", "pesan"] as const) {
          const val = (data as Record<string, unknown>)[key];
          if (Array.isArray(val) && val.length > 0) {
            nextErrors[key] = String(val[0]);
          } else if (typeof val === "string") {
            nextErrors[key] = val;
          }
        }
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length === 0) {
          setGeneralError("Mohon periksa kembali isian formulir Anda.");
        }
        return;
      }

      if (res.status === 429) {
        setGeneralError(
          "Batas pengiriman pesan sementara tercapai (maksimal 5 pesan per jam per alamat IP). Silakan coba kembali nanti."
        );
        return;
      }

      setGeneralError(
        "Terjadi kendala saat mengirim pesan. Silakan coba beberapa saat lagi."
      );
    } catch {
      setGeneralError(
        "Tidak dapat terhubung ke server API sekolah. Pastikan backend berjalan dengan baik."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-[#dde5de] bg-white p-6 shadow-xs sm:p-8"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-[#14221b]">
          Kirim Pesan ke Sekolah
        </h2>
        <p className="mt-1 text-sm text-[#46594f]">
          Ajukan pertanyaan terkait SPMB, program unggulan, kemitraan, maupun
          informasi sekolah lainnya.
        </p>
      </div>

      {successMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0b6b3a]" />
          <span>{successMsg}</span>
        </div>
      )}

      {generalError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <span>{generalError}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="kontak-nama"
            className="mb-1.5 block text-sm font-semibold text-[#14221b]"
          >
            Nama Lengkap <span className="text-red-600">*</span>
          </label>
          <input
            id="kontak-nama"
            name="nama"
            type="text"
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            placeholder="Contoh: Ahmad Fauzi"
            aria-invalid={Boolean(errors.nama)}
            className="w-full rounded-xl border border-[#dde5de] bg-[#faf8f2]/50 px-4 py-2.5 text-sm text-[#14221b] focus:border-[#0b6b3a] focus:bg-white focus:ring-2 focus:ring-[#0b6b3a]/15 focus:outline-none"
          />
          {errors.nama && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.nama}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="kontak-email"
            className="mb-1.5 block text-sm font-semibold text-[#14221b]"
          >
            Alamat Email <span className="text-red-600">*</span>
          </label>
          <input
            id="kontak-email"
            name="email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="nama@email.com"
            aria-invalid={Boolean(errors.email)}
            className="w-full rounded-xl border border-[#dde5de] bg-[#faf8f2]/50 px-4 py-2.5 text-sm text-[#14221b] focus:border-[#0b6b3a] focus:bg-white focus:ring-2 focus:ring-[#0b6b3a]/15 focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="kontak-subjek"
          className="mb-1.5 block text-sm font-semibold text-[#14221b]"
        >
          Subjek Pesan <span className="text-red-600">*</span>
        </label>
        <input
          id="kontak-subjek"
          name="subjek"
          type="text"
          value={form.subjek}
          onChange={(e) => setForm({ ...form, subjek: e.target.value })}
          placeholder="Contoh: Informasi Jadwal SPMB 2027/2028"
          aria-invalid={Boolean(errors.subjek)}
          className="w-full rounded-xl border border-[#dde5de] bg-[#faf8f2]/50 px-4 py-2.5 text-sm text-[#14221b] focus:border-[#0b6b3a] focus:bg-white focus:ring-2 focus:ring-[#0b6b3a]/15 focus:outline-none"
        />
        {errors.subjek && (
          <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
            {errors.subjek}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="kontak-pesan"
          className="mb-1.5 block text-sm font-semibold text-[#14221b]"
        >
          Isi Pesan <span className="text-xs font-normal text-[#46594f]">(minimal 20 karakter)</span>{" "}
          <span className="text-red-600">*</span>
        </label>
        <textarea
          id="kontak-pesan"
          name="pesan"
          rows={5}
          value={form.pesan}
          onChange={(e) => setForm({ ...form, pesan: e.target.value })}
          placeholder="Tuliskan pesan atau pertanyaan Anda secara jelas..."
          aria-invalid={Boolean(errors.pesan)}
          className="w-full rounded-xl border border-[#dde5de] bg-[#faf8f2]/50 px-4 py-2.5 text-sm text-[#14221b] focus:border-[#0b6b3a] focus:bg-white focus:ring-2 focus:ring-[#0b6b3a]/15 focus:outline-none"
        />
        {errors.pesan && (
          <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
            {errors.pesan}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#074d29] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0b6b3a] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Mengirim Pesan...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Kirim Pesan Sekarang
          </>
        )}
      </button>
    </form>
  );
}
