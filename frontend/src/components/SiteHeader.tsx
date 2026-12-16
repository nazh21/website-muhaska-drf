"use client";

import { Lock, Menu, Phone, Mail, MapPin, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface SiteHeaderProps {
  namaSingkat?: string;
  namaLengkap?: string;
  telepon?: string;
  email?: string;
  alamat?: string;
}

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil" },
  { href: "/layanan", label: "Layanan & Program" },
  { href: "/berita", label: "Berita" },
  { href: "/agenda", label: "Agenda" },
  { href: "/kontak", label: "Kontak" },
];

export default function SiteHeader({
  namaSingkat = "MUHASKA",
  namaLengkap = "SMA Muhammadiyah 2 Surakarta",
  telepon = "(0271) 718623",
  email = "smamuh2ska@gmail.com",
  alamat = "Jl. Yosodipuro No. 95, Surakarta",
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#dde5de] bg-white/95 backdrop-blur-md">
      {/* Top Info Bar */}
      <div className="hidden border-b border-[#0a5c32]/20 bg-[#074d29] text-xs text-emerald-50 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#e9c46a]" />
              <span className="max-w-sm truncate">{alamat}</span>
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#e9c46a]" />
              {telepon}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#e9c46a]" />
              {email}
            </span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#dde5de] bg-[#ebf5ee] p-1.5 transition group-hover:border-[#0b6b3a]">
            <img
              src="/muhammadiyah.svg"
              alt="Logo Persyarikatan Muhammadiyah"
              width={36}
              height={36}
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-[#074d29]">
                {namaSingkat}
              </span>
              <span className="rounded-full bg-[#ebf5ee] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#0b6b3a] uppercase">
                Akreditasi A
              </span>
            </div>
            <p className="text-xs font-medium text-[#46594f] line-clamp-1">
              {namaLengkap}
            </p>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                isActive(item.href)
                  ? "bg-[#ebf5ee] font-semibold text-[#074d29]"
                  : "text-[#35463d] hover:bg-[#f3f6f4] hover:text-[#0b6b3a]"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/kelola"
            className={`ml-2 inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
              pathname.startsWith("/kelola") || pathname.startsWith("/masuk")
                ? "border-[#074d29] bg-[#074d29] text-white"
                : "border-[#0b6b3a]/30 bg-white text-[#074d29] hover:border-[#0b6b3a] hover:bg-[#ebf5ee]"
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Portal Pengurus
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Buka menu navigasi"
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#dde5de] bg-white text-[#14221b] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#dde5de] bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Navigasi seluler">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive(item.href)
                    ? "bg-[#ebf5ee] font-semibold text-[#074d29]"
                    : "text-[#35463d] hover:bg-[#f3f6f4]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/kelola"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#074d29] px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Lock className="h-4 w-4" />
              Portal Pengurus (/kelola)
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
