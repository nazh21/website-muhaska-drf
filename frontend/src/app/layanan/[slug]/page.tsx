import { ArrowLeft, PhoneCall } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ApiFetchError, fetchLayananDetail } from "@/lib/api";
import ApiErrorBanner from "@/components/ApiErrorBanner";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const item = await fetchLayananDetail(slug);
    if (!item) {
      return {
        title: "Program Tidak Ditemukan",
      };
    }
    return {
      title: item.nama,
      description: item.ringkasan,
    };
  } catch {
    return {
      title: "Detail Program Sekolah",
    };
  }
}

export default async function LayananDetailPage({ params }: Props) {
  const { slug } = await params;

  let item = null;
  try {
    item = await fetchLayananDetail(slug);
  } catch (err) {
    if (err instanceof ApiFetchError && err.status !== 404) {
      return <ApiErrorBanner message={err.message} />;
    }
    throw err;
  }

  if (!item) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href="/layanan"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b6b3a] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Semua Layanan & Program
      </Link>

      <div className="mt-6 overflow-hidden rounded-3xl border border-[#dde5de] bg-white shadow-xs">
        {item.gambar && (
          <img
            src={item.gambar}
            alt={item.nama}
            className="aspect-16/9 w-full object-cover"
          />
        )}

        <div className="space-y-5 p-6 sm:p-10">
          <span className="inline-block rounded-full bg-[#ebf5ee] px-3 py-1 text-xs font-bold text-[#074d29] uppercase">
            Layanan & Program MUHASKA
          </span>

          <h1 className="font-display text-3xl font-bold text-[#14221b] sm:text-4xl">
            {item.nama}
          </h1>

          <p className="rounded-xl border-l-4 border-[#c49222] bg-[#faf8f2] px-4 py-3 text-sm font-medium text-[#35463d] sm:text-base">
            {item.ringkasan}
          </p>

          <div className="space-y-4 text-sm leading-relaxed whitespace-pre-line text-[#14221b] sm:text-base">
            {item.deskripsi}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#dde5de] pt-6">
            <p className="text-sm text-[#46594f]">
              Ingin berkonsultasi mengenai program ini atau pendaftaran SPMB?
            </p>
            <Link
              href="/kontak"
              className="inline-flex items-center gap-2 rounded-xl bg-[#074d29] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b6b3a]"
            >
              <PhoneCall className="h-4 w-4" />
              Hubungi Panitia & Sekolah
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
