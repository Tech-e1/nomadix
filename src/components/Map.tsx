"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Customize the map tile layer for dark theme
const DarkTileLayer = () => {
  return (
    <TileLayer
      url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attributions">CARTO</a>'
    />
  );
};

// Component to update the map center dynamically
const UpdateMapCenter = ({ latitude, longitude }: { latitude: number; longitude: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([latitude, longitude], 13);
  }, [latitude, longitude, map]);
  return null;
};

const Map = ({ latitude, longitude }: { latitude: number; longitude: number }) => {
  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={13}
      style={{ height: "100%", width: "100%" }}
      zoomControl={false}
      className="bg-gray-900"
    >
      <UpdateMapCenter latitude={latitude} longitude={longitude} />
      <DarkTileLayer />
      <Marker position={[latitude, longitude]}>
        <Popup className="bg-gray-800 text-gray-100 border-gray-700">
          Mock Location: {latitude.toFixed(4)}, {longitude.toFixed(4)}
        </Popup>
      </Marker>
    </MapContainer>
  );
};

export default Map;