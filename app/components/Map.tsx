"use client";
import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import L, { Map as LeafletMap, LeafletMouseEvent } from "leaflet";

interface MapProps {
  onPlaceClick: (place: string, lat: number, lng: number) => void;
}

export default function Map({ onPlaceClick }: MapProps) {
  const mapRef = useRef<LeafletMap | null>(null);
  const lastCountryRef = useRef<string>("");

  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map("map").setView([20.5937, 78.9629], 2);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
      }).addTo(map);

      map.on("click", (e: LeafletMouseEvent) => {
        fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${e.latlng.lat}&lon=${e.latlng.lng}`
        )
          .then((res) => res.json())
          .then((data) => {
            const country = data?.address?.country;
            if (country && country !== lastCountryRef.current) {
              lastCountryRef.current = country;
              onPlaceClick(country, e.latlng.lat, e.latlng.lng);
            }
          })
          .catch(() => {});
      });

      mapRef.current = map;
    }
  }, [onPlaceClick]);

  return <div id="map" style={{ height: "500px", width: "100%" }}></div>;
}