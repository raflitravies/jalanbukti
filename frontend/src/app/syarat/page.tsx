import { Reveal } from "@/components/motion";
import { PageFrame } from "@/components/page-frame";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Syarat Penggunaan - Pantau Publik" };

export default function Page() {
  return (
    <PageFrame width="narrow">
      <PageHeader
        eyebrow="Informasi"
        title="Syarat Penggunaan"
        subtitle="Terakhir diperbarui: Desember 2026. Dokumen ini adalah draf untuk versi demonstrasi Pantau Publik."
      />

      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Tentang layanan</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Pantau Publik adalah platform transparansi infrastruktur publik yang membantu warga menyampaikan
          temuan ketidaksesuaian pekerjaan jalan dan memantau tindak lanjutnya. Versi ini berisi data simulasi
          untuk keperluan demonstrasi.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Kewajiban pengguna</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Laporan harus berdasarkan kondisi nyata yang Anda lihat atau alami. Dilarang mengirim laporan palsu,
          menyesatkan, atau yang mengandung ujaran kebencian, data pribadi orang lain, maupun konten melanggar
          hukum.
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Jaga kerahasiaan kata sandi Anda. Anda bertanggung jawab atas aktivitas di akun Anda.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Peninjauan dan publikasi</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Setiap laporan diperiksa reviewer. Reviewer dapat meminta informasi tambahan, menolak laporan yang
          tidak memenuhi syarat, serta memutuskan apakah laporan dipublikasikan.
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Dinas terkait menanggapi laporan melalui platform dan dapat diminta melakukan tindakan korektif.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Konten yang Anda unggah</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Anda tetap memiliki foto dan teks yang Anda unggah, dan memberi Pantau Publik izin untuk
          menampilkannya pada laporan yang dipublikasikan serta memprosesnya sesuai alur penanganan.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Batasan tanggung jawab</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Pantau Publik tidak menjamin suatu laporan akan ditindaklanjuti dalam waktu tertentu. Platform ini
          membantu mencatat dan membuat prosesnya terlihat, bukan menggantikan kewenangan instansi.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Perubahan</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Syarat ini dapat diperbarui. Perubahan penting akan diumumkan di platform.
        </p>
      </Reveal>
    </PageFrame>
  );
}
