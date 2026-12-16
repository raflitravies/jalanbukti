export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  href?: string;
  done?: boolean;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapProps {
  markers?: MapMarker[];
  /** Mode memilih titik: klik peta atau geser pin untuk menentukan lokasi. */
  picker?: boolean;
  value?: LatLng | null;
  onPick?: (pos: LatLng) => void;
  heightClass?: string;
  /** Pusat awal bila belum ada titik (default: Bandar Lampung). */
  center?: [number, number];
}
