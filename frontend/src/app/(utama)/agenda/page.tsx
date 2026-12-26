import { Calendar, CheckCircle2, Clock, MapPin } from "lucide-react";
import type { Metadata } from "next";

import ApiErrorBanner from "@/components/ApiErrorBanner";
import { fetchAgenda } from "@/lib/api";
import { formatTanggalJamWib } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda Kegiatan Sekolah",
  description:
    "Jadwal kegiatan mendatang dan riwayat agenda terlaksana di SMA Muhammadiyah 2 Surakarta (MUHASKA).",
};

export default async function AgendaPage() {
  let akanDatang: Awaited<ReturnType<typeof fetchAgenda>> = [];
  let selesai: Awaited<ReturnType<typeof fetchAgenda>> = [];
  let errorMessage: string | null = null;

  try {
    [akanDatang, selesai] = await Promise.all([
      fetchAgenda("akan-datang"),
      fetchAgenda("selesai"),
    ]);
  } catch (err) {
    errorMessage =
      err instanceof Error ? err.message : "Gagal memuat agenda sekolah.";
  }

  if (errorMessage) {
    return <ApiErrorBanner message={errorMessage} />;
  }

  return (
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#0b6b3a] uppercase">
            <Calendar className="h-4 w-4" />
            Kalender Akademik & Kegiatan
          </div>
          <h1 className="font-display mt-1.5 text-3xl font-bold text-[#14221b] sm:text-4xl">
            Agenda SMA Muhammadiyah 2 Surakarta
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#46594f] sm:text-base">
            Jadwal agenda sekolah yang dipisahkan antara kegiatan mendatang dan
            arsip agenda yang telah terlaksana.
          </p>
        </div>

        {/* Bagian 1: Agenda Akan Datang */}
        <section className="space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[#dde5de] pb-3">
            <Clock className="h-5 w-5 text-[#0b6b3a]" />
            <h2 className="font-display text-2xl font-bold text-[#14221b]">
              Agenda Akan Datang
            </h2>
            <span className="rounded-full bg-[#ebf5ee] px-2.5 py-0.5 text-xs font-bold text-[#074d29]">
              {akanDatang.length} Kegiatan
            </span>
          </div>

          {akanDatang.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {akanDatang.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#0b6b3a]/25 bg-white p-6 shadow-xs"
                >
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#ebf5ee] px-3 py-1 text-xs font-bold text-[#074d29]">
                      <Clock className="h-3.5 w-3.5" />
                      {formatTanggalJamWib(item.waktu_mulai)}
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#14221b]">
                      {item.nama_kegiatan}
                    </h3>
                    {item.keterangan && (
                      <p className="text-sm leading-relaxed text-[#46594f]">
                        {item.keterangan}
                      </p>
                    )}
                  </div>

                  <p className="mt-4 inline-flex items-center gap-2 border-t border-[#dde5de] pt-3 text-sm font-medium text-[#35463d]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#0b6b3a]" />
                    {item.tempat}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#dde5de] bg-white p-6 text-sm text-[#46594f]">
              Belum ada agenda mendatang yang tercatat.
            </div>
          )}
        </section>

        {/* Bagian 2: Agenda Sudah Terlaksana */}
        <section className="space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[#dde5de] pb-3">
            <CheckCircle2 className="h-5 w-5 text-[#46594f]" />
            <h2 className="font-display text-2xl font-bold text-[#14221b]">
              Agenda Sudah Terlaksana
            </h2>
            <span className="rounded-full bg-[#f0f3f0] px-2.5 py-0.5 text-xs font-bold text-[#46594f]">
              {selesai.length} Arsip
            </span>
          </div>

          {selesai.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {selesai.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#dde5de] bg-white/80 p-5"
                >
                  <div className="space-y-2">
                    <span className="inline-block rounded-md bg-[#f3f6f4] px-2.5 py-1 text-xs font-semibold text-[#46594f]">
                      {formatTanggalJamWib(item.waktu_mulai)}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#14221b]">
                      {item.nama_kegiatan}
                    </h3>
                    {item.keterangan && (
                      <p className="text-xs leading-relaxed text-[#46594f]">
                        {item.keterangan}
                      </p>
                    )}
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#46594f]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0b6b3a]" />
                    {item.tempat}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#dde5de] bg-white p-6 text-sm text-[#46594f]">
              Belum ada arsip agenda terlaksana.
            </div>
          )}
        </section>
      </div>
    );
}
