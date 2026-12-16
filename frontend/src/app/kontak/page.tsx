import { Clock, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";

import KontakForm from "@/components/KontakForm";
import { fetchProfilSafe } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kontak & Layanan Informasi",
  description:
    "Hubungi SMA Muhammadiyah 2 Surakarta (Jl. Yosodipuro No. 95, Surakarta): informasi alamat, telepon, jam layanan sekretariat, dan formulir pesan resmi.",
};

export default async function KontakPage() {
  const profil = await fetchProfilSafe();

  const alamat =
    profil?.alamat ??
    "Jl. Yosodipuro No. 95, Kel. Mangkubumen, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57139";
  const telepon = profil?.telepon ?? "(0271) 718623";
  const email = profil?.email ?? "smamuh2ska@gmail.com";
  const jamLayanan =
    profil?.jam_layanan || "Senin–Jumat, 07.30 – 15.00 WIB";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <span className="text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
          Sekretariat & Hubungan Masyarakat
        </span>
        <h1 className="font-display mt-1.5 text-3xl font-bold text-[#14221b] sm:text-4xl">
          Hubungi SMA Muhammadiyah 2 Surakarta
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#46594f] sm:text-base">
          Silakan kunjungi sekretariat sekolah atau sampaikan pertanyaan dan
          aspirasi Anda melalui formulir kontak berikut.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Info Kontak */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="space-y-5 rounded-2xl border border-[#dde5de] bg-[#074d29] p-6 text-emerald-50 shadow-xs sm:p-8">
            <h2 className="font-display text-2xl font-bold text-white">
              Alamat & Jam Layanan
            </h2>

            <ul className="space-y-4 text-sm text-emerald-100/90">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#e9c46a]" />
                <div>
                  <p className="font-semibold text-white">Alamat Kampus</p>
                  <p className="mt-0.5 leading-relaxed">{alamat}</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#e9c46a]" />
                <div>
                  <p className="font-semibold text-white">Telepon Sekolah</p>
                  <p className="mt-0.5">{telepon}</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#e9c46a]" />
                <div>
                  <p className="font-semibold text-white">Email Resmi</p>
                  <p className="mt-0.5">{email}</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#e9c46a]" />
                <div>
                  <p className="font-semibold text-white">Jam Layanan</p>
                  <p className="mt-0.5">{jamLayanan}</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#dde5de] bg-white p-6 shadow-xs">
            <h3 className="font-display text-lg font-bold text-[#14221b]">
              Lokasi Kampus Strategis
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#46594f]">
              Kampus SMA Muhammadiyah 2 Surakarta berlokasi di kawasan Pasar
              Beling, Mangkubumen, Banjarsari — mudah dijangkau dari pusat Kota
              Surakarta dan Koridor Batik Solo Trans.
            </p>
            <a
              href="https://maps.google.com/?q=SMA+Muhammadiyah+2+Surakarta+Jl+Yosodipuro+95"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b6b3a] hover:underline"
            >
              Buka Lokasi di Peta
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </aside>

        {/* Formulir Kirim Pesan */}
        <div className="lg:col-span-7">
          <KontakForm />
        </div>
      </div>
    </div>
  );
}
