"use client";

import { useState } from "react";
import { Icon, inputClass } from "@/components/ui";
import { MapView } from "./map-view";
import type { LatLng } from "./map-types";

export function LocationPicker({
  value,
  onChange,
  text,
  onTextChange,
}: {
  value: LatLng | null;
  onChange: (pos: LatLng | null) => void;
  text: string;
  onTextChange: (text: string) => void;
}) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  function detectMyLocation() {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Browser ini tidak mendukung deteksi lokasi. Klik langsung di peta.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setGeoError("Lokasi tidak bisa dibaca. Izinkan akses lokasi di browser, atau klik langsung di peta.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-sm text-light-on-surface">
          Alamat atau patokan lokasi
        </span>
        <input
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          maxLength={255}
          placeholder="Contoh: Jl. Raden Intan, depan Pasar Tamin, sisi kiri arah kota"
          className={inputClass}
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={detectMyLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container px-4 py-2 font-label text-label-lg text-light-primary transition-colors hover:bg-accent-soft disabled:opacity-60 cursor-pointer"
        >
          <Icon name="my_location" className="text-title-md text-accent" />
          {locating ? "Mencari lokasi..." : "Gunakan lokasi saya"}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 rounded-full px-3 py-2 font-label text-label-md text-light-on-surface-variant transition-colors hover:bg-accent-soft hover:text-light-primary cursor-pointer"
          >
            <Icon name="close" className="text-body-md" />
            Hapus titik
          </button>
        )}
        <span className="font-body text-body-sm text-light-on-surface-variant">
          atau klik peta di bawah, pin bisa digeser.
        </span>
      </div>

      {geoError && <p className="font-body text-body-sm text-status-amber-text">{geoError}</p>}

      <MapView picker value={value} onPick={(p) => onChange(p)} heightClass="h-72" />

      <p className="font-mono text-mono-sm text-light-on-surface-variant">
        {value
          ? `Titik: ${value.lat.toFixed(6)}, ${value.lng.toFixed(6)}`
          : "Belum ada titik di peta."}
      </p>
    </div>
  );
}
