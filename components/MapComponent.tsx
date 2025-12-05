import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import { divIcon } from 'leaflet';
import { Spot, GeoLocation } from '../types';

interface MapComponentProps {
  userLocation: GeoLocation | null;
  spots: Spot[];
  onSpotClick: (spot: Spot) => void;
}

// Custom hook to update map center when user location is found
// Only centers the first time location is acquired to allow user panning
const RecenterMap = ({ location }: { location: GeoLocation | null }) => {
  const map = useMap();
  const hasCentered = useRef(false);

  useEffect(() => {
    if (location && !hasCentered.current) {
      map.setView([location.lat, location.lng], 15);
      hasCentered.current = true;
    }
  }, [location, map]);
  return null;
};

export const MapComponent: React.FC<MapComponentProps> = ({ userLocation, spots, onSpotClick }) => {
  const defaultPosition: [number, number] = [35.6895, 139.6917]; // Default to Tokyo if no loc
  const center = userLocation ? [userLocation.lat, userLocation.lng] as [number, number] : defaultPosition;

  // Define icons using pure CSS for a minimalist look
  
  // Private Spot: Dark Slate Circle
  const privateIcon = divIcon({
    className: 'bg-transparent border-none',
    html: `<div class="w-4 h-4 rounded-full bg-slate-900 border-[2px] border-white shadow-[0_2px_4px_rgba(0,0,0,0.25)]"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8], // Center point
    popupAnchor: [0, -8],
  });

  // Public Spot: Indigo Circle
  const publicIcon = divIcon({
    className: 'bg-transparent border-none',
    html: `<div class="w-4 h-4 rounded-full bg-indigo-500 border-[2px] border-white shadow-[0_2px_4px_rgba(0,0,0,0.25)]"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8], // Center point
    popupAnchor: [0, -8],
  });

  // Minimalist Pulsing Blue Dot for User Location
  const userIcon = divIcon({
    className: 'bg-transparent border-none',
    html: `
      <div class="relative flex items-center justify-center w-8 h-8">
        <span class="absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-30 animate-ping"></span>
        <span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-blue-500 border-[2px] border-white shadow-sm ring-1 ring-black/5"></span>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

  return (
    <MapContainer 
      center={center} 
      zoom={13} 
      scrollWheelZoom={true} 
      zoomControl={false}
      className="w-full h-full outline-none"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      
      <RecenterMap location={userLocation} />

      {spots.map((spot) => (
        <Marker 
          key={spot.id} 
          position={[spot.location.lat, spot.location.lng]}
          icon={spot.isPublic ? publicIcon : privateIcon}
          eventHandlers={{
            click: () => onSpotClick(spot),
          }}
        />
      ))}

      {/* User Location Marker (Pulsing Dot) */}
      {userLocation && (
        <Marker 
          position={[userLocation.lat, userLocation.lng]}
          icon={userIcon}
          zIndexOffset={1000} // Ensure user location is always on top
        />
      )}
    </MapContainer>
  );
};