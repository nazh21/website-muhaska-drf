import type { Metadata } from "next";
import { Suspense } from "react";

import MasukClient from "@/components/MasukClient";

export const metadata: Metadata = {
  title: "Masuk Pengurus",
  description:
    "Halaman login pengurus SMA Muhammadiyah 2 Surakarta untuk mengakses dashboard pengelolaan berita dan pesan masuk.",
};

export default function MasukPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-[#46594f]">
          Memuat halaman masuk...
        </div>
      }
    >
      <MasukClient />
    </Suspense>
  );
}
