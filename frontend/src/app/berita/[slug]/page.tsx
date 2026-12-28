import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import LinkPending from "@/components/LinkPending";
import ApiErrorBanner from "@/components/ApiErrorBanner";
import { ApiFetchError, fetchBeritaDetail, fetchBeritaPage } from "@/lib/api";
import { formatTanggalIndonesia } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const post = await fetchBeritaDetail(slug);
    if (!post) {
      return { title: "Berita Tidak Ditemukan" };
    }
    return {
      title: post.judul,
      description: post.ringkasan,
    };
  } catch {
    return { title: "Detail Berita Sekolah" };
  }
}

export default async function BeritaDetailPage({ params }: Props) {
  const { slug } = await params;

  let post = null;
  try {
    post = await fetchBeritaDetail(slug);
  } catch (err) {
    if (err instanceof ApiFetchError && err.status !== 404) {
      return <ApiErrorBanner message={err.message} />;
    }
    throw err;
  }

  if (!post) {
    notFound();
  }

  let related: typeof post[] = [];
  try {
    const latest = await fetchBeritaPage(1);
    related = latest.results.filter((item) => item.slug !== post.slug).slice(0, 3);
  } catch {
    related = [];
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b6b3a] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Semua Berita
        </Link>

        <article className="mt-6 overflow-hidden rounded-3xl border border-[#dde5de] bg-white shadow-xs">
          {post.gambar_sampul && (
            <img
              src={post.gambar_sampul}
              alt={post.judul}
              className="aspect-16/9 w-full object-cover"
            />
          )}

          <div className="space-y-5 p-6 sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#ebf5ee] px-3.5 py-1 text-xs font-semibold text-[#074d29]">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={post.tanggal_terbit}>
                {formatTanggalIndonesia(post.tanggal_terbit)}
              </time>
            </div>

            <h1 className="font-display text-2xl leading-tight font-bold text-[#14221b] sm:text-4xl">
              {post.judul}
            </h1>

            <p className="rounded-xl border-l-4 border-[#0b6b3a] bg-[#faf8f2] px-4 py-3 text-sm leading-relaxed font-medium text-[#35463d] sm:text-base">
              {post.ringkasan}
            </p>

            <div className="space-y-4 pt-2 text-sm leading-relaxed whitespace-pre-line text-[#14221b] sm:text-base">
              {post.isi}
            </div>
          </div>
        </article>
      </div>

      {/* Berita Lainnya */}
      {related.length > 0 && (
        <section className="mx-auto mt-14 max-w-6xl border-t border-[#dde5de] pt-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-[#14221b]">
              Berita Lainnya
            </h2>
            <Link
              href="/berita"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0b6b3a] hover:underline"
            >
              Lihat semua
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {related.map((other) => (
              <article
                key={other.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#dde5de] bg-white shadow-xs transition hover:border-[#0b6b3a]/40"
              >
                {other.gambar_sampul && (
                  <img
                    src={other.gambar_sampul}
                    alt={other.judul}
                    className="aspect-16/10 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <time className="text-xs font-semibold text-[#0b6b3a]">
                    {formatTanggalIndonesia(other.tanggal_terbit)}
                  </time>
                  <h3 className="font-display mt-1.5 line-clamp-2 text-base font-bold text-[#14221b]">
                    <Link
                      href={`/berita/${other.slug}`}
                      className="hover:text-[#0b6b3a]"
                    >
                      {other.judul}
                      <LinkPending />
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#46594f]">
                    {other.ringkasan}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
