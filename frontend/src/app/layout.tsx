import type { Metadata } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";

import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { fetchProfilSafe, fetchTautanSafe } from "@/lib/api";

import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const loraDisplay = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
});

export const metadata: Metadata = {
  title: {
    default: "SMA Muhammadiyah 2 Surakarta (MUHASKA)",
    template: "%s | MUHASKA — SMA Muhammadiyah 2 Surakarta",
  },
  description:
    "Portal informasi profil, pimpinan sekolah, program unggulan Tahfidz Al-Qosimi, Industri Kreatif Digital, berita terbaru, agenda kegiatan, dan layanan kontak SMA Muhammadiyah 2 Surakarta.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profil, tautan] = await Promise.all([
    fetchProfilSafe(),
    fetchTautanSafe(),
  ]);

  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${loraDisplay.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#faf8f2] text-[#14221b]">
        <SiteHeader
          namaSingkat={profil?.nama_singkat}
          namaLengkap={profil?.nama}
          telepon={profil?.telepon}
          email={profil?.email}
          alamat={profil?.alamat}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter profil={profil} tautan={tautan} />
      </body>
    </html>
  );
}
