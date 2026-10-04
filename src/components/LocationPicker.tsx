import React, { useState, useCallback, useRef, useEffect } from 'react';
import { APIProvider, Map, useMap } from '@vis.gl/react-google-maps';
import { MapPin, Loader } from 'lucide-react';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAP_API;

interface LocationPickerProps {
  position: { lat: number; lng: number };
  onLocationChange: (lat: number, lng: number) => void;
}

// Inner component that has access to the map instance
const DragMap: React.FC<{ position: { lat: number; lng: number }; onLocationChange: (lat: number, lng: number) => void }> = ({
  position,
  onLocationChange
}) => {
  const map = useMap();
  const [isDragging, setIsDragging] = useState(false);
  const isExternalUpdate = useRef(false);

  // When parent updates position (e.g. search), pan map there
  useEffect(() => {
    if (map) {
      isExternalUpdate.current = true;
      map.panTo(position);
    }
  }, [position, map]);

  // Listen to drag events
  useEffect(() => {
    if (!map) return;

    const onDragStart = () => {
      setIsDragging(true);
    };

    const onDragEnd = () => {
      setIsDragging(false);
      const center = map.getCenter();
      if (center) {
        onLocationChange(center.lat(), center.lng());
      }
    };

    const dragStartListener = map.addListener('dragstart', onDragStart);
    const dragEndListener = map.addListener('dragend', onDragEnd);

    return () => {
      google.maps.event.removeListener(dragStartListener);
      google.maps.event.removeListener(dragEndListener);
    };
  }, [map, onLocationChange]);

  return (
    <>
      {/* Fixed center pin — Uber style */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
        <div className="flex flex-col items-center" style={{ marginTop: '-40px' }}>
          <div
            className="transition-transform duration-200"
            style={{ transform: isDragging ? 'translateY(-10px) scale(1.15)' : 'translateY(0) scale(1)' }}
          >
            {/* Pin head */}
            <div className="w-10 h-10 bg-brand-strawberry rounded-full border-4 border-white shadow-lg flex items-center justify-center">
              <MapPin size={18} className="text-white" fill="white" />
            </div>
          </div>
          {/* Pin tail */}
          <div
            className="w-1 bg-brand-strawberry rounded transition-all duration-200"
            style={{
              height: isDragging ? '32px' : '24px',
              opacity: isDragging ? 0.7 : 1
            }}
          />
          {/* Shadow dot under pin */}
          <div
            className="rounded-full bg-black/20 transition-all duration-200"
            style={{
              width: isDragging ? '18px' : '12px',
              height: isDragging ? '6px' : '4px',
            }}
          />
        </div>
      </div>

      {/* Drag hint overlay when idle */}
      {!isDragging && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
          <div className="bg-white/90 backdrop-blur-sm text-xs text-brand-charcoal px-3 py-1.5 rounded-full shadow-md border border-gray-100 font-medium">
            Drag map to move pin
          </div>
        </div>
      )}
    </>
  );
};

const LocationPicker: React.FC<LocationPickerProps> = ({ position, onLocationChange }) => {
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} libraries={['places']}>
      <div className="relative w-full h-[300px] rounded-xl overflow-hidden">
        <Map
          defaultCenter={position}
          defaultZoom={14}
          disableDefaultUI={true}
          zoomControl={true}
          gestureHandling="greedy"
          mapId="hansi-cakes-map"
          style={{ width: '100%', height: '100%' }}
        >
          <DragMap position={position} onLocationChange={onLocationChange} />
        </Map>
      </div>
    </APIProvider>
  );
};

export default LocationPicker;
