import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "JalanBukti — Public Infrastructure Evidence & Accountability Platform",
  description:
      "Platform transparansi dan keterlacakan bukti pemeliharaan infrastruktur publik.",
};

export default function RootLayout({
                                     children,
                                   }: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      </body>
      </html>
  );
}