import { ArrowRight, BookOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import LinkPending from "@/components/LinkPending";
import ApiErrorBanner from "@/components/ApiErrorBanner";
import { fetchLayananList } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Layanan & Program Unggulan",
  description:
    "Daftar program unggulan, fasilitas modern, ekstrakurikuler, e-learning CBT, dan informasi SPMB SMA Muhammadiyah 2 Surakarta.",
};

export default async function LayananPage() {
  let layananList: Awaited<ReturnType<typeof fetchLayananList>> = [];
  let errorMessage: string | null = null;

  try {
    layananList = await fetchLayananList();
  } catch (err) {
    errorMessage =
      err instanceof Error ? err.message : "Gagal memuat layanan sekolah.";
  }

  if (errorMessage) {
    return <ApiErrorBanner message={errorMessage} />;
  }

  return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
            <BookOpen className="h-4 w-4" />
            Program Pendidikan & Fasilitas
          </div>
          <h1 className="font-display mt-1.5 text-3xl font-bold text-[#14221b] sm:text-4xl">
            Layanan & Program SMA Muhammadiyah 2 Surakarta
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#46594f] sm:text-base">
            Menggabungkan pembinaan tahfidz, kreativitas industri digital,
            pendampingan masuk perguruan tinggi negeri, serta fasilitas kampus
            berstandar Sekolah Penggerak dan Adiwiyata.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {layananList.map((item) => (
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
                <h2 className="font-display text-lg font-bold text-[#14221b]">
                  <Link
                    href={`/layanan/${item.slug}`}
                    className="hover:text-[#0b6b3a]"
                  >
                    {item.nama}
                    <LinkPending />
                  </Link>
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#46594f]">
                  {item.ringkasan}
                </p>
                <Link
                  href={`/layanan/${item.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b6b3a] hover:underline"
                >
                  Baca detail program
                  <ArrowRight className="h-4 w-4" />
                  <LinkPending />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
}
