import { ExternalLink, Mail, MapPin, Phone, Clock } from "lucide-react";
import Link from "next/link";

import type { Profil, Tautan } from "@/lib/types";

interface SiteFooterProps {
  profil: Profil | null;
  tautan: Tautan[];
}

export default function SiteFooter({ profil, tautan }: SiteFooterProps) {
  const namaSekolah = profil?.nama ?? "SMA Muhammadiyah 2 Surakarta";
  const alamat =
    profil?.alamat ??
    "Jl. Yosodipuro No. 95, Kel. Mangkubumen, Kec. Banjarsari, Kota Surakarta 57139";
  const telepon = profil?.telepon ?? "(0271) 718623";
  const email = profil?.email ?? "smamuh2ska@gmail.com";
  const jamLayanan =
    profil?.jam_layanan || "Senin–Jumat, 07.30 – 15.00 WIB";

  return (
    <footer className="mt-auto border-t border-[#0b6b3a]/20 bg-[#074d29] text-emerald-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Identitas Sekolah */}
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                <img
                  src="/muhammadiyah.svg"
                  alt="Logo Muhammadiyah"
                  width={38}
                  height={38}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#e9c46a] uppercase">
                  {profil?.organisasi_induk ??
                    "Majelis Dikdasmen dan PNF PDM Kota Surakarta"}
                </p>
                <h2 className="font-display text-xl font-bold text-white">
                  {namaSekolah}
                </h2>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-emerald-100/90">
              {profil?.tagline ??
                "Religius, Kreatif, Berkarakter — TUMALUNG (Bersatu, Beramal, Unggul)"}
            </p>

            <ul className="space-y-2.5 text-sm text-emerald-100/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e9c46a]" />
                <span>{alamat}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#e9c46a]" />
                <span>{telepon}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#e9c46a]" />
                <span>{email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#e9c46a]" />
                <span>{jamLayanan}</span>
              </li>
            </ul>
          </div>

          {/* Navigasi Halaman */}
          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-[#e9c46a] uppercase">
              Jelajahi Website
            </h3>
            <ul className="space-y-2 text-sm text-emerald-100/90">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/profil" className="hover:text-white hover:underline">
                  Profil & Pimpinan Sekolah
                </Link>
              </li>
              <li>
                <Link href="/layanan" className="hover:text-white hover:underline">
                  Layanan & Program Unggulan
                </Link>
              </li>
              <li>
                <Link href="/berita" className="hover:text-white hover:underline">
                  Berita & Pengumuman
                </Link>
              </li>
              <li>
                <Link href="/agenda" className="hover:text-white hover:underline">
                  Agenda Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/kontak" className="hover:text-white hover:underline">
                  Kontak & Kirim Pesan
                </Link>
              </li>
              <li>
                <Link href="/masuk" className="hover:text-white hover:underline">
                  Masuk Pengurus
                </Link>
              </li>
            </ul>
          </div>

          {/* Tautan Terkait dari API */}
          <div className="space-y-3 md:col-span-4">
            <h3 className="text-xs font-bold tracking-wider text-[#e9c46a] uppercase">
              Tautan Terkait Resmi
            </h3>
            {tautan.length > 0 ? (
              <ul className="space-y-2.5 text-sm text-emerald-100/90">
                {tautan.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-white hover:underline"
                    >
                      <span>{item.nama}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#e9c46a]" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-2 text-sm text-emerald-100/90">
                <li>
                  <a
                    href="https://muhammadiyah.or.id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white hover:underline"
                  >
                    PP Muhammadiyah
                    <ExternalLink className="h-3.5 w-3.5 text-[#e9c46a]" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://muhaska.sch.id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white hover:underline"
                  >
                    Website Resmi SMA Muh 2 Surakarta
                    <ExternalLink className="h-3.5 w-3.5 text-[#e9c46a]" />
                  </a>
                </li>
              </ul>
            )}
          </div>
        </div>

        {/* Disclaimer & Atribusi Wajib (Anti-Penalti -5) */}
        <div className="mt-10 border-t border-emerald-200/20 pt-6 text-xs leading-relaxed text-emerald-100/80 space-y-1.5">
          <p className="font-medium text-white">
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis
            Framework (TIF1336), bukan website resmi SMA Muhammadiyah 2 Surakarta.
          </p>
          <p>
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via
            Wikimedia Commons, lisensi{" "}
            <span className="underline">CC BY-SA 4.0</span>. Sumber data, dokumen
            BOSP/SPMB, dan dokumentasi visual berasal dari kanal resmi SMA
            Muhammadiyah 2 Surakarta (muhaska.sch.id, @muhasolo, dan YouTube
            @smamuhammadiyah2surakartao130).
          </p>
        </div>
      </div>
    </footer>
  );
}
