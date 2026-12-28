import { ArrowRight, Newspaper } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import LinkPending from "@/components/LinkPending";
import ApiErrorBanner from "@/components/ApiErrorBanner";
import {
  BeritaPagination,
  BeritaSearchBar,
} from "@/components/BeritaFilters";
import { ApiFetchError, fetchBeritaPage } from "@/lib/api";
import { formatTanggalIndonesia } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berita & Pengumuman Sekolah",
  description:
    "Kumpulan berita, prestasi siswa, laporan realisasi BOSP/BOSKIN, revitalisasi kampus, dan pengumuman SMA Muhammadiyah 2 Surakarta.",
};

type Props = {
  searchParams: Promise<{ page?: string; q?: string }>;
};

export default async function BeritaPage({ searchParams }: Props) {
  const sp = await searchParams;
  const rawPage = Number(sp.page ?? "1");
  const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const query = typeof sp.q === "string" ? sp.q : "";

  let data: Awaited<ReturnType<typeof fetchBeritaPage>> | null = null;
  let isInvalidPage = false;
  let errorMessage: string | null = null;

  try {
    data = await fetchBeritaPage(currentPage, query);
  } catch (err) {
    if (err instanceof ApiFetchError && err.status === 404) {
      isInvalidPage = true;
    } else {
      errorMessage =
        err instanceof Error ? err.message : "Gagal memuat daftar berita.";
    }
  }

  if (isInvalidPage) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-[#14221b]">
          Halaman Berita Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-[#46594f]">
          Nomor halaman melebihi total halaman berita yang tersedia.
        </p>
        <Link
          href="/berita"
          className="mt-5 inline-flex items-center rounded-xl bg-[#074d29] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Kembali ke Halaman 1
        </Link>
      </div>
    );
  }

  if (errorMessage || !data) {
    return <ApiErrorBanner message={errorMessage ?? "Gagal memuat berita."} />;
  }

  return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 space-y-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
              <Newspaper className="h-4 w-4" />
              Publikasi Sekolah
            </div>
            <h1 className="font-display mt-1.5 text-3xl font-bold text-[#14221b] sm:text-4xl">
              Berita & Kabar Terkini
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#46594f] sm:text-base">
              Informasi kegiatan siswa, prestasi kejuaraan, revitalisasi
              sarana prasarana, serta transparansi program sekolah.
            </p>
          </div>

          <BeritaSearchBar initialQuery={query} />

          {query.trim() && (
            <p className="text-sm text-[#46594f]">
              Menampilkan hasil pencarian untuk{" "}
              <span className="font-semibold text-[#14221b]">“{query.trim()}”</span>{" "}
              ({data.count} artikel ditemukan).
            </p>
          )}
        </div>

        {data.results.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.results.map((post) => (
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
                    <h2 className="font-display mt-1.5 line-clamp-2 text-lg font-bold text-[#14221b]">
                      <Link
                        href={`/berita/${post.slug}`}
                        className="hover:text-[#0b6b3a]"
                      >
                        {post.judul}
                        <LinkPending />
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[#46594f]">
                      {post.ringkasan}
                    </p>
                    <Link
                      href={`/berita/${post.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b6b3a] hover:underline"
                    >
                      Baca selengkapnya
                      <ArrowRight className="h-4 w-4" />
                      <LinkPending />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <BeritaPagination
              currentPage={currentPage}
              totalCount={data.count}
              pageSize={6}
              query={query}
            />
          </>
        ) : (
          <div className="rounded-2xl border border-[#dde5de] bg-white p-10 text-center">
            <h2 className="font-display text-xl font-bold text-[#14221b]">
              Belum Ada Berita yang Cocok
            </h2>
            <p className="mt-2 text-sm text-[#46594f]">
              Coba kata kunci lain atau lihat kembali seluruh berita terbaru sekolah.
            </p>
            <Link
              href="/berita"
              className="mt-4 inline-flex items-center rounded-xl bg-[#074d29] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b6b3a]"
            >
              Reset Pencarian
            </Link>
          </div>
        )}
      </div>
    );
}
