"use client";

import { Loader2 } from "lucide-react";
import { useLinkStatus } from "next/link";

// loading.tsx di rute detail akan membuat slug yang tidak ada berstatus 200, jadi loading ditampilkan dari link-nya
export default function LinkPending() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return (
    <span
      role="status"
      className="fixed top-4 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#074d29] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-lg"
    >
      <Loader2 className="h-4 w-4 animate-spin" />
      Memuat halaman...
    </span>
  );
}
