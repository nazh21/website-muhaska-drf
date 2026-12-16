import { AlertTriangle } from "lucide-react";
import Link from "next/link";

interface ApiErrorBannerProps {
  title?: string;
  message?: string;
}

export default function ApiErrorBanner({
  title = "Data Sedang Tidak Dapat Dimuat",
  message = "Layanan backend API belum merespons. Silakan coba muat ulang beberapa saat lagi.",
}: ApiErrorBannerProps) {
  return (
    <div
      role="alert"
      className="mx-auto my-10 max-w-2xl rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
        <div className="space-y-2">
          <h2 className="text-base font-bold">{title}</h2>
          <p className="text-sm leading-relaxed text-amber-900">{message}</p>
          <div className="pt-1">
            <Link
              href="/"
              className="inline-flex items-center rounded-lg bg-amber-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
