"use client";

import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CONTACT_BOUTIQUE } from "@/lib/boutique";

const POSITION_BOUTIQUE: L.LatLngTuple = [
  48.863267324638656, 2.3722557171213485,
];

// Icônes servies depuis /public/leaflet : celles du paquet perdent leur chemin
// une fois passées par le bundler.
const ICONE_BOUTIQUE = L.icon({
  iconUrl: "/leaflet/marker-icon.png",
  iconRetinaUrl: "/leaflet/marker-icon-2x.png",
  shadowUrl: "/leaflet/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Le plan situe la boutique ; l'adresse et l'itinéraire sont dans la fiche à
// côté. D'où : pas de déplacement au doigt sur mobile (la page défile
// normalement), pas de zoom à la molette, et ni la carte ni le marqueur dans
// la tabulation. Le zoom et la mention OpenStreetMap restent accessibles.
export function Map() {
  return (
    <MapContainer
      center={POSITION_BOUTIQUE}
      zoom={16}
      zoomControl={false}
      scrollWheelZoom={false}
      dragging={!L.Browser.mobile}
      keyboard={false}
      className="absolute inset-0 z-0"
    >
      {/* Adresse recommandée par OpenStreetMap, sans sous-domaines a/b/c */}
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <ZoomControl
        position="bottomright"
        zoomInTitle="Zoom avant"
        zoomOutTitle="Zoom arrière"
      />
      <Marker
        position={POSITION_BOUTIQUE}
        icon={ICONE_BOUTIQUE}
        alt="Cleacode"
        keyboard={false}
      >
        <Popup>Cleacode, {CONTACT_BOUTIQUE.adresse}</Popup>
      </Marker>
    </MapContainer>
  );
}
