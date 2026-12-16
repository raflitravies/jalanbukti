"use client";

import { Icon } from "@/components/ui";
import { MapView } from "./map-view";

export function CaseLocationCard({
  title = "Lokasi Laporan",
  latitude,
  longitude,
  locationText,
  caseNumber,
}: {
  title?: string;
  latitude: number | null;
  longitude: number | null;
  locationText: string | null;
  caseNumber?: string;
}) {
  if (latitude == null && longitude == null && !locationText) {
    return null;
  }
  const hasPoint = latitude != null && longitude != null;
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-light-outline-variant bg-light-surface-container p-5 shadow-card">
      <div className="flex items-center gap-2">
        <Icon name="location_on" className="text-title-lg text-accent" />
        <h2 className="font-title text-title-md text-light-primary">{title}</h2>
      </div>
      {locationText && (
        <p className="font-body text-body-md text-light-on-surface">{locationText}</p>
      )}
      {hasPoint && (
        <>
          <MapView
            heightClass="h-64"
            markers={[
              {
                id: "case",
                lat: latitude as number,
                lng: longitude as number,
                title: caseNumber ?? "Lokasi laporan",
                subtitle: locationText ?? undefined,
              },
            ]}
          />
          <a
            href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=18/${latitude}/${longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1 font-label text-label-md text-accent hover:text-light-primary"
          >
            <span className="font-mono text-mono-sm">
              {(latitude as number).toFixed(6)}, {(longitude as number).toFixed(6)}
            </span>
            <Icon name="open_in_new" className="text-body-md" />
          </a>
        </>
      )}
    </section>
  );
}
