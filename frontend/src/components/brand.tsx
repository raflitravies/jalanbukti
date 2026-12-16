import Link from "next/link";

/** Satu-satunya logo JalanBukti. Dipakai di semua halaman. */
export function BrandMark({
  href = "/",
  subtitle,
  tone = "light",
}: {
  href?: string;
  subtitle?: string;
  /** "light" = latar putih, "dark" = latar navy gelap (footer) */
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <Link
      href={href}
      aria-label="JalanBukti, ke halaman awal"
      className="group flex items-center gap-gutter-sm"
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-md shadow-sm transition-transform duration-200 group-hover:scale-105 ${
          dark
            ? "bg-light-primary-container text-light-on-primary-container"
            : "bg-light-primary text-light-on-primary"
        }`}
      >
        <span
          className="material-symbols-outlined text-title-lg"
          style={{ fontVariationSettings: "'FILL' 1" }}
          aria-hidden="true"
        >
          deployed_code
        </span>
      </div>
      <div className="flex flex-col">
        <span
          className={`font-headline text-title-lg leading-6 ${dark ? "text-on-brand-navy" : "text-light-primary"}`}
        >
          JalanBukti
        </span>
        {subtitle && (
          <span
            className={`font-label text-label-sm ${dark ? "text-light-inverse-primary" : "text-light-on-surface-variant"}`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </Link>
  );
}
