import { Building2, Clock, History, Mail, MapPin, Phone, Users } from "lucide-react";
import type { Metadata } from "next";

import ApiErrorBanner from "@/components/ApiErrorBanner";
import { fetchPengurus, fetchProfil } from "@/lib/api";
import { getInitials } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil & Pimpinan Sekolah",
  description:
    "Profil lengkap, sejarah sejak 1954, visi dan misi, serta jajaran pimpinan SMA Muhammadiyah 2 Surakarta (MUHASKA).",
};

export default async function ProfilPage() {
  let profil = null;
  let pengurusList: Awaited<ReturnType<typeof fetchPengurus>> = [];
  let errorMessage: string | null = null;

  try {
    [profil, pengurusList] = await Promise.all([
      fetchProfil(),
      fetchPengurus(),
    ]);
  } catch (err) {
    errorMessage =
      err instanceof Error ? err.message : "Gagal memuat profil sekolah.";
  }

  if (errorMessage) {
    return <ApiErrorBanner message={errorMessage} />;
  }

  if (!profil) {
    return (
      <ApiErrorBanner
        title="Profil Belum Tersedia"
        message="Data profil organisasi belum diisi di backend."
      />
    );
  }

  return (
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        {/* Header Profil */}
        <section className="grid items-center gap-8 rounded-3xl border border-[#dde5de] bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-10">
          <div className="space-y-4 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ebf5ee] px-3.5 py-1 text-xs font-bold tracking-wide text-[#074d29] uppercase">
              <Building2 className="h-3.5 w-3.5" />
              {profil.jenis} · {profil.organisasi_induk}
            </span>
            <h1 className="font-display text-3xl font-bold text-[#14221b] sm:text-4xl">
              {profil.nama}
            </h1>
            <p className="text-sm font-semibold text-[#0b6b3a] sm:text-base">
              {profil.tagline}
            </p>
            <p className="text-sm leading-relaxed text-[#46594f] sm:text-base">
              {profil.tentang}
            </p>
          </div>

          <div className="lg:col-span-5">
            {profil.gambar_utama && (
              <img
                src={profil.gambar_utama}
                alt={profil.nama}
                className="aspect-4/3 w-full rounded-2xl border border-[#dde5de] object-cover"
              />
            )}
          </div>
        </section>

        {/* Sejarah & Kontak Singkat */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#dde5de] bg-white p-6 shadow-xs lg:col-span-8 sm:p-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
              <History className="h-4 w-4" />
              Sejarah Singkat
            </div>
            <h2 className="font-display text-2xl font-bold text-[#14221b]">
              Perjalanan Sejak 12 Juli 1954
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-line text-[#35463d] sm:text-base">
              {profil.sejarah}
            </p>
          </div>

          <aside className="space-y-4 rounded-2xl border border-[#dde5de] bg-[#074d29] p-6 text-emerald-50 shadow-xs lg:col-span-4">
            <h2 className="font-display text-xl font-bold text-white">
              Informasi Sekretariat
            </h2>
            <ul className="space-y-3 text-sm text-emerald-100/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e9c46a]" />
                <span>{profil.alamat}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#e9c46a]" />
                <span>{profil.telepon}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#e9c46a]" />
                <span>{profil.email}</span>
              </li>
              {profil.jam_layanan && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#e9c46a]" />
                  <span>{profil.jam_layanan}</span>
                </li>
              )}
            </ul>
          </aside>
        </section>

        {/* Visi & Misi */}
        <section className="grid gap-6 md:grid-cols-12">
          <div className="rounded-2xl border border-[#dde5de] bg-white p-6 shadow-xs md:col-span-5 sm:p-8">
            <span className="text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
              Visi Sekolah
            </span>
            <blockquote className="font-display mt-3 text-lg leading-relaxed font-semibold text-[#14221b] sm:text-xl">
              “{profil.visi}”
            </blockquote>
          </div>

          <div className="rounded-2xl border border-[#dde5de] bg-white p-6 shadow-xs md:col-span-7 sm:p-8">
            <span className="text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
              Misi Sekolah
            </span>
            <ol className="mt-4 space-y-3">
              {profil.misi_list.map((poin, idx) => (
                <li key={poin} className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ebf5ee] text-xs font-bold text-[#074d29]">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5 text-sm leading-relaxed text-[#35463d] sm:text-base">
                    {poin}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Susunan Pengurus / Pimpinan Sekolah */}
        <section className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
              <Users className="h-4 w-4" />
              Struktur Manajemen
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold text-[#14221b] sm:text-3xl">
              Pimpinan & Pengurus Sekolah
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pengurusList.map((orang) => (
              <article
                key={orang.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#dde5de] bg-white shadow-xs"
              >
                {orang.foto ? (
                  <img
                    src={orang.foto}
                    alt={orang.nama}
                    className="aspect-4/3 w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex aspect-4/3 items-center justify-center bg-gradient-to-br from-[#074d29] to-[#0b6b3a] text-white">
                    <div className="text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e9c46a]/60 bg-white/10 text-xl font-bold tracking-wider">
                        {getInitials(orang.nama)}
                      </div>
                      <p className="mt-2 text-xs text-emerald-100/80">
                        Foto resmi belum tersedia
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#14221b]">
                      {orang.nama}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#0b6b3a]">
                      {orang.jabatan}
                    </p>
                  </div>
                  <p className="mt-3 inline-flex w-fit rounded-md bg-[#faf8f2] px-2.5 py-1 text-xs font-semibold text-[#46594f] border border-[#dde5de]">
                    Periode: {orang.periode}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    );
}
