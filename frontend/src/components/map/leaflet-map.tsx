"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MapMarker, MapProps } from "./map-types";

const DEFAULT_CENTER: [number, number] = [-6.9824, 110.4096];

function pinIcon(done?: boolean) {
  return L.divIcon({
    className: "jb-pin-wrap",
    html: `<span class="jb-pin${done ? " jb-pin--done" : ""}"></span>`,
    iconSize: [30, 38],
    iconAnchor: [15, 36],
    popupAnchor: [0, -32],
  });
}

function popupContent(m: MapMarker) {
  const box = document.createElement("div");
  box.className = "jb-popup";
  const title = document.createElement("strong");
  title.textContent = m.title;
  box.appendChild(title);
  if (m.subtitle) {
    const sub = document.createElement("div");
    sub.textContent = m.subtitle;
    box.appendChild(sub);
  }
  if (m.href) {
    const a = document.createElement("a");
    a.href = m.href;
    a.textContent = "Lihat laporan →";
    box.appendChild(a);
  }
  return box;
}

export default function LeafletMap({
  markers = [],
  picker = false,
  value = null,
  onPick,
  heightClass = "h-72",
  center = DEFAULT_CENTER,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const pickRef = useRef<L.Marker | null>(null);
  const onPickRef = useRef(onPick);

  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  // buat peta sekali
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView(center, 13);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; kontributor OpenStreetMap",
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    if (picker) {
      map.on("click", (ev: L.LeafletMouseEvent) => {
        onPickRef.current?.({ lat: ev.latlng.lat, lng: ev.latlng.lng });
      });
    }
    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      pickRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // marker tampilan
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    markers.forEach((m) => {
      L.marker([m.lat, m.lng], { icon: pinIcon(m.done) })
        .bindPopup(popupContent(m))
        .addTo(layer);
    });
    if (markers.length === 1) {
      map.setView([markers[0].lat, markers[0].lng], 16);
    } else if (markers.length > 1) {
      map.fitBounds(L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number])), {
        padding: [36, 36],
        maxZoom: 16,
      });
    }
  }, [markers]);

  // marker pilihan (mode picker)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !picker) return;
    if (!value) {
      pickRef.current?.remove();
      pickRef.current = null;
      return;
    }
    if (!pickRef.current) {
      const marker = L.marker([value.lat, value.lng], { icon: pinIcon(), draggable: true }).addTo(map);
      marker.on("dragend", () => {
        const p = marker.getLatLng();
        onPickRef.current?.({ lat: p.lat, lng: p.lng });
      });
      pickRef.current = marker;
    } else {
      pickRef.current.setLatLng([value.lat, value.lng]);
    }
    map.setView([value.lat, value.lng], Math.max(map.getZoom(), 16));
  }, [value, picker]);

  return (
    <div
      ref={containerRef}
      className={`${heightClass} w-full overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface-container-low`}
      role="application"
      aria-label={picker ? "Peta untuk memilih lokasi" : "Peta lokasi laporan"}
    />
  );
}
