"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ExternalLink } from "lucide-react";

const defaultIcon = L.icon({
  iconUrl: "/leaflet/marker-icon.png",
  iconRetinaUrl: "/leaflet/marker-icon-2x.png",
  shadowUrl: "/leaflet/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const CLEACODE_POSITION: [number, number] = [
  48.863267324638656, 2.3722557171213485,
];

const GOOGLE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${CLEACODE_POSITION[0]},${CLEACODE_POSITION[1]}`;

export function Map() {
  return (
    <div className="relative isolate h-full w-full overflow-hidden rounded-2xl border shadow-md">
      <MapContainer
        center={CLEACODE_POSITION}
        zoom={16}
        scrollWheelZoom={false}
        dragging={!L.Browser.mobile}
        zoomControl={false}
        className="isolate z-0 h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl zoomInTitle="Zoom avant" zoomOutTitle="Zoom arrière" />
        <Marker position={CLEACODE_POSITION} icon={defaultIcon} alt="Cleacode">
          <Popup>Cleacode - 98 Bv. Richard Lenoir, 75011 Paris</Popup>
        </Marker>
      </MapContainer>
      <a
        href={GOOGLE_MAPS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute right-3 top-3 z-1000 flex items-center gap-1.5 rounded-md bg-card/95 px-3 py-1.5 text-xs font-medium shadow-md backdrop-blur-sm transition-colors hover:bg-card"
      >
        <ExternalLink className="size-3.5" />
        Ouvrir dans Maps
      </a>
    </div>
  );
}
