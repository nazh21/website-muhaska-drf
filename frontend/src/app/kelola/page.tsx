import type { Metadata } from "next";

import KelolaClient from "@/components/KelolaClient";

export const metadata: Metadata = {
  title: "Dashboard Pengurus",
  description:
    "Panel manajemen konten berita dan pesan masuk untuk pengurus SMA Muhammadiyah 2 Surakarta.",
};

export default function KelolaPage() {
  return <KelolaClient />;
}
