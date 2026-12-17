import type { Metadata } from "next";
// Semua font di bawah ini di-self-host lewat paket npm @fontsource/material-symbols
// (file font ikut dibundel saat `pnpm install`, tanpa perlu mengunduh apa pun dari
// internet saat build atau saat halaman dibuka). Sebelumnya situs memuat Material
// Symbols dan 3 font teks langsung dari fonts.googleapis.com di runtime lewat tag
// <link> — begitu CDN itu lambat/terblokir di perangkat pengunjung, SEMUA ikon di
// seluruh aplikasi berubah jadi pecahan teks aneh (karena ikonnya sebenarnya glyph
// font). Pendekatan ini sempat dicoba dengan next/font/google, tapi itu memindahkan
// masalahnya ke waktu build: next/font/google tetap mengunduh font dari Google Fonts
// saat `next build`, jadi build akan gagal total di lingkungan dengan akses keluar
// yang dibatasi. Paket @fontsource tidak terima beda — filenya sudah ada di
// node_modules begitu "pnpm install" selesai.
import "material-symbols/outlined.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/red-hat-mono/500.css";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "Pantau Publik — Platform Akuntabilitas Infrastruktur Publik",
  description:
    "Pantau Publik menghubungkan warga, reviewer independen, dan institusi untuk melacak laporan infrastruktur publik secara transparan dan dapat dipertanggungjawabkan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased font-body">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
