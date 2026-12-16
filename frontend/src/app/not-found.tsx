import { ArrowLeft, Compass, Newspaper, School } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan (404)",
  description:
    "Halaman, layanan, atau berita yang Anda cari tidak tersedia atau masih berupa draf.",
};

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="inline-flex items-center rounded-full border border-[#0b6b3a]/25 bg-[#ebf5ee] px-4 py-1 text-xs font-bold tracking-wider text-[#074d29] uppercase">
        Galat 404
      </span>
      <h1 className="font-display mt-5 text-4xl font-bold tracking-tight text-[#14221b] sm:text-5xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-4 max-w-lg text-base leading-relaxed text-[#46594f]">
        Maaf, alamat halaman yang Anda tuju tidak tersedia, sudah dipindahkan,
        atau artikel tersebut masih belum diterbitkan untuk publik.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#074d29] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6b3a]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>
        <Link
          href="/berita"
          className="inline-flex items-center gap-2 rounded-xl border border-[#dde5de] bg-white px-4 py-2.5 text-sm font-semibold text-[#14221b] hover:border-[#0b6b3a] hover:text-[#0b6b3a]"
        >
          <Newspaper className="h-4 w-4" />
          Lihat Berita
        </Link>
        <Link
          href="/layanan"
          className="inline-flex items-center gap-2 rounded-xl border border-[#dde5de] bg-white px-4 py-2.5 text-sm font-semibold text-[#14221b] hover:border-[#0b6b3a] hover:text-[#0b6b3a]"
        >
          <Compass className="h-4 w-4" />
          Program Sekolah
        </Link>
        <Link
          href="/profil"
          className="inline-flex items-center gap-2 rounded-xl border border-[#dde5de] bg-white px-4 py-2.5 text-sm font-semibold text-[#14221b] hover:border-[#0b6b3a] hover:text-[#0b6b3a]"
        >
          <School className="h-4 w-4" />
          Profil MUHASKA
        </Link>
      </div>
    </section>
  );
}
