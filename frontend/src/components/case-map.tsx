import { Icon } from "@/components/ui";

export function CaseLocationMap({
                                    latitude,
                                    longitude,
                                    label,
                                }: {
    latitude: number | null | undefined;
    longitude: number | null | undefined;
    label?: string;
}) {
    if (latitude == null || longitude == null) return null;

    const delta = 0.004;
    const bbox = `${longitude - delta},${latitude - delta},${longitude + delta},${latitude + delta}`;
    const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
        bbox
    )}&layer=mapnik&marker=${latitude},${longitude}`;
    const externalUrl = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;

    return (
        <div className="rounded-xl border border-soft-gray bg-light-surface-container overflow-hidden">
            <div className="px-4 py-2.5 border-b border-light-outline-variant flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-navy">
                    <Icon name="location_on" className="text-title-md text-teal" />
                    <span className="font-label text-label-md">
            {label ?? "Titik Koordinat Laporan"}
          </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
            ({latitude.toFixed(5)}, {longitude.toFixed(5)})
          </span>
                </div>
                <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-label-sm text-teal hover:underline"
                >
                    <span>Buka Peta Penuh</span>
                    <Icon name="open_in_new" className="text-body-sm" />
                </a>
            </div>
            <iframe
                title="Peta Lokasi Laporan"
                src={embedUrl}
                className="w-full h-56 border-0"
                loading="lazy"
            />
        </div>
    );
}