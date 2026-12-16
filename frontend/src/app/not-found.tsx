import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <PageFrame width="narrow">
      <div className="flex flex-col items-center gap-gutter-md py-section text-center">
        <span className="font-headline text-display-lg-mobile md:text-display-lg text-accent">404</span>
        <h1 className="font-headline text-headline-md text-light-primary">Halaman tidak ditemukan</h1>
        <p className="max-w-md font-body text-body-md text-light-on-surface-variant text-pretty">
          Alamat yang Anda buka tidak ada atau sudah dipindahkan. Periksa kembali alamatnya, atau kembali ke
          halaman utama.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-sm">
          <LinkButton href="/" icon="home">
            Ke Home
          </LinkButton>
          <LinkButton href="/projects" variant="secondary" icon="folder_open">
            Jelajahi Proyek
          </LinkButton>
        </div>
        <Link href="/statistik" className="font-label text-label-md text-accent hover:text-light-primary">
          atau lihat statistik publik
        </Link>
      </div>
    </PageFrame>
  );
}
