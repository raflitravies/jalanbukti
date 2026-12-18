import { Reveal } from "@/components/motion";
import { PageFrame } from "@/components/page-frame";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Kebijakan Privasi - Pantau Publik" };

export default function Page() {
  return (
    <PageFrame width="narrow">
      <PageHeader
        eyebrow="Informasi"
        title="Kebijakan Privasi"
        subtitle="Terakhir diperbarui: Desember 2026. Dokumen ini adalah draf untuk versi demonstrasi Pantau Publik."
      />

      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Data yang kami kumpulkan</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Saat mendaftar: nama, alamat email, dan kata sandi (disimpan dalam bentuk acak/hash, bukan teks
          asli).
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Saat membuat laporan: judul, deskripsi, foto atau berkas bukti, serta lokasi kerusakan berupa alamat
          dan titik koordinat yang Anda pilih sendiri.
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Data teknis yang diperlukan agar layanan berjalan, misalnya cookie sesi masuk.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Cara kami menggunakan data</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Data dipakai untuk memproses laporan Anda, menghubungkan Anda dengan reviewer dan dinas terkait,
          mengirim pemberitahuan status laporan, dan mengirim email atur ulang kata sandi.
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Kami tidak menjual data pribadi Anda dan tidak memakainya untuk iklan.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Apa yang bisa dilihat publik</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Laporan hanya tampil di halaman publik setelah reviewer menyetujui publikasinya. Yang tampil adalah
          judul, deskripsi, lokasi kerusakan, bukti yang disetujui, dan perkembangan penanganan.
        </p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Email dan kata sandi Anda tidak pernah ditampilkan ke publik. Reviewer yang menangani laporan Anda
          dapat melihat nama dan email Anda untuk mengabari perkembangan laporan. Hindari mengunggah foto yang
          memperlihatkan wajah atau plat nomor orang lain.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Lokasi</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Lokasi yang Anda isi dianggap sebagai lokasi kerusakan infrastruktur, bukan lokasi pribadi Anda.
          Fitur &quot;Gunakan lokasi saya&quot; hanya aktif bila Anda mengizinkannya di browser dan Anda bisa
          mengubah atau menghapus titiknya sebelum mengirim.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Penyimpanan dan hak Anda</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Data disimpan selama diperlukan untuk akuntabilitas penanganan laporan. Anda dapat meminta koreksi
          atau penghapusan akun dengan menghubungi administrator platform.
        </p>
      </Reveal>
      <Reveal as="section" className="flex flex-col gap-2">
        <h2 className="font-headline text-headline-sm text-light-primary">Kontak</h2>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Pertanyaan tentang privasi dapat disampaikan kepada pengelola Pantau Publik melalui halaman Tentang
          Kami.
        </p>
      </Reveal>
    </PageFrame>
  );
}
