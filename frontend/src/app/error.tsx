"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="mx-auto max-w-2xl space-y-4 px-4 py-20 text-center sm:px-6">
      <h1 className="font-display text-2xl font-bold text-[#14221b]">
        Halaman belum bisa dimuat
      </h1>
      <p className="text-sm leading-relaxed text-[#46594f]">
        Data dari server sedang tidak dapat diambil. Silakan coba lagi beberapa
        saat lagi.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-xl bg-[#0b6b3a] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#074d29]"
      >
        Coba lagi
      </button>
    </section>
  );
}
