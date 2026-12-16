"use client";

import dynamic from "next/dynamic";
import type { MapProps } from "./map-types";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full animate-pulse rounded-lg border border-light-outline-variant bg-light-surface-container-low" />
  ),
});

export function MapView(props: MapProps) {
  return <LeafletMap {...props} />;
}
