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

  picker?: boolean;
  value?: LatLng | null;
  onPick?: (pos: LatLng) => void;
  heightClass?: string;

  center?: [number, number];
}
