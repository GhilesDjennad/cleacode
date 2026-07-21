"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const CLEACODE_POSITION: [number, number] = [
  48.863267324638656, 2.3722557171213485,
];

export function Map() {
  return (
    <MapContainer
      center={CLEACODE_POSITION}
      zoom={16}
      scrollWheelZoom={false}
      className="isolate z-0 h-full w-full rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={CLEACODE_POSITION} icon={defaultIcon}>
        <Popup>Cleacode - 98 Bv. Richard Lenoir, 75011 Paris</Popup>
      </Marker>
    </MapContainer>
  );
}
