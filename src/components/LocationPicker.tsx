import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons broken by webpack/vite bundling
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface LocationPickerProps {
  position: [number, number];
  onLocationChange: (lat: number, lng: number) => void;
}

const LocationPicker: React.FC<LocationPickerProps> = ({ position, onLocationChange }) => {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Init map centered on Sri Lanka
    const map = L.map(containerRef.current, {
      center: position,
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Custom pink marker icon
    const customIcon = L.divIcon({
      className: '',
      html: `<div style="
        width:32px; height:32px;
        background:#e11d48;
        border:3px solid white;
        border-radius:50% 50% 50% 0;
        transform:rotate(-45deg);
        box-shadow:0 2px 10px rgba(0,0,0,0.3);
      "></div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    const marker = L.marker(position, {
      draggable: true,
      icon: customIcon,
    }).addTo(map);

    // Drag end → notify parent
    marker.on('dragend', () => {
      const { lat, lng } = marker.getLatLng();
      onLocationChange(lat, lng);
    });

    // Click on map → move marker + notify parent
    map.on('click', (e: L.LeafletMouseEvent) => {
      marker.setLatLng(e.latlng);
      onLocationChange(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Pan map & move marker when position prop changes externally (e.g. address search)
  useEffect(() => {
    if (mapRef.current && markerRef.current) {
      mapRef.current.setView(position, 15);
      markerRef.current.setLatLng(position);
    }
  }, [position]);

  return (
    <div
      ref={containerRef}
      style={{ height: '300px', width: '100%', borderRadius: '16px', overflow: 'hidden', zIndex: 0 }}
    />
  );
};

export default LocationPicker;
