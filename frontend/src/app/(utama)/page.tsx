import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  MapPin,
  Newspaper,
  PhoneCall,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import LinkPending from "@/components/LinkPending";
import ApiErrorBanner from "@/components/ApiErrorBanner";
import {
  fetchAgenda,
  fetchBeritaPage,
  fetchLayananList,
  fetchProfil,
} from "@/lib/api";
import { formatTanggalIndonesia, formatTanggalJamWib } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Beranda — SMA Muhammadiyah 2 Surakarta (MUHASKA)",
  description:
    "Beranda website SMA Muhammadiyah 2 Surakarta (MUHASKA): profil sekolah penggerak akreditasi A, program unggulan Tahfidz & Industri Kreatif Digital, berita terbaru, dan agenda mendatang.",
};

export default async function HomePage() {
  let profil = null;
  let layananList: Awaited<ReturnType<typeof fetchLayananList>> = [];
  let beritaPage: Awaited<ReturnType<typeof fetchBeritaPage>> = {
    count: 0,
    next: null,
    previous: null,
    results: [],
  };
  let agendaMendatang: Awaited<ReturnType<typeof fetchAgenda>> = [];
  let errorMessage: string | null = null;

  try {
    [profil, layananList, beritaPage, agendaMendatang] = await Promise.all([
      fetchProfil(),
      fetchLayananList(),
      fetchBeritaPage(1),
      fetchAgenda("akan-datang"),
    ]);
  } catch (err) {
    errorMessage =
      err instanceof Error ? err.message : "Gagal memuat halaman beranda.";
  }

  if (errorMessage) {
    return <ApiErrorBanner message={errorMessage} />;
  }

  const topLayanan = layananList.slice(0, 3);
  const topBerita = beritaPage.results.slice(0, 3);
  const topAgenda = agendaMendatang.slice(0, 3);

  return (
      <div>
        {/* Hero Architectural Section */}
        <section className="relative overflow-hidden border-b border-[#dde5de] bg-[#074d29] text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-200/30 bg-emerald-900/50 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#e9c46a]">
                <span>{profil?.jenis ?? "AUM Pendidikan"}</span>
                <span>•</span>
                <span>
                  {profil?.organisasi_induk ??
                    "Majelis Dikdasmen dan PNF PDM Kota Surakarta"}
                </span>
              </div>

              <h1 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
                {profil?.nama ?? "SMA Muhammadiyah 2 Surakarta"}
              </h1>

              <p className="text-base font-medium text-[#e9c46a] sm:text-lg">
                {profil?.tagline ??
                  "Religius, Kreatif, Berkarakter — TUMALUNG (Bersatu, Beramal, Unggul)"}
              </p>

              <p className="max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
                {profil?.tentang}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/layanan"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#e9c46a] px-5 py-3 text-sm font-bold text-[#074d29] transition hover:bg-[#f2d58a]"
                >
                  Jelajahi Program Unggulan
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/kontak"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  <PhoneCall className="h-4 w-4" />
                  Hubungi Sekolah / Info SPMB
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/20 bg-emerald-950/40 shadow-2xl">
                {profil?.gambar_utama ? (
                  <img
                    src={profil.gambar_utama}
                    alt={`Gedung utama ${profil.nama}`}
                    className="aspect-4/3 w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-4/3 items-center justify-center bg-emerald-900/60 p-8 text-center text-sm text-emerald-100">
                    Kampus {profil?.nama_singkat ?? "MUHASKA"} Surakarta
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tiga Angka Penting */}
          {profil && (
            <div className="border-t border-white/15 bg-[#053b1f]">
              <div className="mx-auto grid max-w-6xl divide-y divide-white/10 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
                {profil.tiga_angka_penting.map((angka, idx) => (
                  <div
                    key={angka.label}
                    className="flex items-center justify-between px-4 py-5 sm:justify-start sm:gap-4"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#e9c46a]">
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-display text-2xl font-bold text-white sm:text-3xl">
                        {angka.nilai}
                      </p>
                      <p className="text-xs font-medium tracking-wide text-emerald-100/80 uppercase">
                        {idx === 0 && "Sejak "}
                        {angka.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Visi & Profil Singkat */}
        {profil && (
          <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <div className="grid gap-6 rounded-2xl border border-[#dde5de] bg-white p-6 shadow-xs md:grid-cols-12 md:p-8">
              <div className="space-y-2 md:col-span-4">
                <span className="text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
                  Visi Pendidikan
                </span>
                <h2 className="font-display text-2xl font-bold text-[#14221b]">
                  Berakar pada Nilai Islami & Siap Era Digital
                </h2>
                <Link
                  href="/profil"
                  className="inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-[#0b6b3a] hover:underline"
                >
                  Baca sejarah & jajaran pimpinan
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="flex items-center md:col-span-8">
                <blockquote className="rounded-xl border-l-4 border-[#0b6b3a] bg-[#ebf5ee]/70 px-5 py-4 text-sm leading-relaxed font-medium text-[#14221b] italic sm:text-base">
                  “{profil.visi}”
                </blockquote>
              </div>
            </div>
          </section>
        )}

        {/* 3 Layanan / Program Unggulan */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
                <BookOpen className="h-4 w-4" />
                Program & Layanan Sekolah
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#14221b] sm:text-3xl">
                Layanan & Program Unggulan
              </h2>
            </div>
            <Link
              href="/layanan"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#074d29] hover:underline"
            >
              Lihat semua program
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {topLayanan.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#dde5de] bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#0b6b3a]/40 hover:shadow-md"
              >
                {item.gambar && (
                  <img
                    src={item.gambar}
                    alt={item.nama}
                    className="aspect-16/10 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold text-[#14221b]">
                    <Link
                      href={`/layanan/${item.slug}`}
                      className="hover:text-[#0b6b3a]"
                    >
                      {item.nama}
                      <LinkPending />
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[#46594f]">
                    {item.ringkasan}
                  </p>
                  <Link
                    href={`/layanan/${item.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0b6b3a] hover:underline"
                  >
                    Pelajari detail
                    <ArrowRight className="h-4 w-4" />
                    <LinkPending />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3 Berita Terbaru */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
                <Newspaper className="h-4 w-4" />
                Kabar Sekolah
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#14221b] sm:text-3xl">
                Berita & Prestasi Terbaru
              </h2>
            </div>
            <Link
              href="/berita"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#074d29] hover:underline"
            >
              Semua berita
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {topBerita.map((post) => (
              <article
                key={post.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#dde5de] bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#0b6b3a]/40 hover:shadow-md"
              >
                {post.gambar_sampul && (
                  <img
                    src={post.gambar_sampul}
                    alt={post.judul}
                    className="aspect-16/10 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <time
                    dateTime={post.tanggal_terbit}
                    className="text-xs font-semibold text-[#0b6b3a]"
                  >
                    {formatTanggalIndonesia(post.tanggal_terbit)}
                  </time>
                  <h3 className="font-display mt-1.5 line-clamp-2 text-lg font-bold text-[#14221b]">
                    <Link
                      href={`/berita/${post.slug}`}
                      className="hover:text-[#0b6b3a]"
                    >
                      {post.judul}
                      <LinkPending />
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[#46594f]">
                    {post.ringkasan}
                  </p>
                  <Link
                    href={`/berita/${post.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#0b6b3a] hover:underline"
                  >
                    Baca selengkapnya
                    <ArrowRight className="h-4 w-4" />
                    <LinkPending />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 3 Agenda Mendatang */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="rounded-3xl border border-[#dde5de] bg-white p-6 shadow-xs sm:p-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
                  <Calendar className="h-4 w-4" />
                  Kalender Kegiatan
                </div>
                <h2 className="font-display mt-1 text-2xl font-bold text-[#14221b]">
                  Agenda Mendatang
                </h2>
              </div>
              <Link
                href="/agenda"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#074d29] hover:underline"
              >
                Lihat seluruh agenda
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {topAgenda.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-3">
                {topAgenda.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#dde5de] bg-[#faf8f2] p-5"
                  >
                    <div className="space-y-2">
                      <span className="inline-block rounded-md bg-[#ebf5ee] px-2.5 py-1 text-xs font-semibold text-[#074d29]">
                        {formatTanggalJamWib(item.waktu_mulai)}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#14221b]">
                        {item.nama_kegiatan}
                      </h3>
                      {item.keterangan && (
                        <p className="text-xs leading-relaxed text-[#46594f]">
                          {item.keterangan}
                        </p>
                      )}
                    </div>
                    <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#35463d]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0b6b3a]" />
                      {item.tempat}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#46594f]">
                Belum ada agenda mendatang yang dijadwalkan saat ini.
              </p>
            )}
          </div>
        </section>
      </div>
    );
}
