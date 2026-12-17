import Link from "next/link";

/** Satu-satunya logo Pantau Publik. Dipakai di semua halaman. */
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
      aria-label="Pantau Publik, ke halaman awal"
      className="group flex items-center gap-gutter-sm"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white shadow-sm transition-transform duration-200 group-hover:scale-105 p-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/pantau-publik-logo.png"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-contain"
        />
      </div>
      <div className="flex flex-col">
        <span
          className={`font-headline text-title-lg leading-6 ${dark ? "text-on-brand-navy" : "text-light-primary"}`}
        >
          Pantau Publik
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
