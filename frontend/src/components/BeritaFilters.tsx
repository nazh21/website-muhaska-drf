"use client";

import { ChevronLeft, ChevronRight, Loader2, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

interface BeritaSearchBarProps {
  initialQuery: string;
}

export function BeritaSearchBar({ initialQuery }: BeritaSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  const navigateWithQuery = (nextQuery: string) => {
    const params = new URLSearchParams();
    if (nextQuery.trim()) {
      params.set("q", nextQuery.trim());
    }
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/berita?${qs}` : "/berita");
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigateWithQuery(query);
  };

  const handleReset = () => {
    setQuery("");
    startTransition(() => {
      router.push("/berita");
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
      role="search"
      aria-label="Cari berita sekolah"
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#46594f]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul atau topik berita (mis. Tahfidz, BOSP, SPMB, Prestasi)..."
          className="w-full rounded-xl border border-[#dde5de] bg-white py-2.5 pr-10 pl-10 text-sm text-[#14221b] placeholder:text-[#7c8c83] focus:border-[#0b6b3a] focus:ring-2 focus:ring-[#0b6b3a]/15 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={handleReset}
            aria-label="Hapus kata kunci pencarian"
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#46594f] hover:bg-[#f3f6f4]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#074d29] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b6b3a] disabled:opacity-60"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Memuat...
          </>
        ) : (
          "Cari Berita"
        )}
      </button>
    </form>
  );
}

interface BeritaPaginationProps {
  currentPage: number;
  totalCount: number;
  pageSize?: number;
  query: string;
}

export function BeritaPagination({
  currentPage,
  totalCount,
  pageSize = 6,
  query,
}: BeritaPaginationProps) {
  const router = useRouter();
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  if (totalPages <= 1) return null;

  const goToPage = (page: number) => {
    const params = new URLSearchParams();
    if (page > 1) params.set("page", String(page));
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    router.push(qs ? `/berita?${qs}` : "/berita");
  };

  return (
    <nav
      aria-label="Navigasi halaman berita"
      className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#dde5de] pt-6"
    >
      <p className="text-sm text-[#46594f]">
        Halaman <span className="font-semibold text-[#14221b]">{currentPage}</span> dari{" "}
        <span className="font-semibold text-[#14221b]">{totalPages}</span> ({totalCount}{" "}
        berita terbit)
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-[#dde5de] bg-white px-3.5 py-2 text-sm font-semibold text-[#14221b] transition hover:border-[#0b6b3a] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" />
          Sebelumnya
        </button>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => goToPage(pageNum)}
              aria-current={pageNum === currentPage ? "page" : undefined}
              className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                pageNum === currentPage
                  ? "bg-[#074d29] text-white"
                  : "border border-[#dde5de] bg-white text-[#14221b] hover:border-[#0b6b3a]"
              }`}
            >
              {pageNum}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-[#dde5de] bg-white px-3.5 py-2 text-sm font-semibold text-[#14221b] transition hover:border-[#0b6b3a] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Berikutnya
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
