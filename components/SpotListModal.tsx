import React, { useMemo } from 'react';
import { X, MapPin, Navigation } from 'lucide-react';
import { Spot, GeoLocation } from '../types';
import { calculateDistance, formatDistance } from '../utils';

interface SpotListModalProps {
  isOpen: boolean;
  onClose: () => void;
  spots: Spot[];
  userLocation: GeoLocation | null;
  onSelectSpot: (spot: Spot) => void;
}

export const SpotListModal: React.FC<SpotListModalProps> = ({
  isOpen,
  onClose,
  spots,
  userLocation,
  onSelectSpot,
}) => {
  if (!isOpen) return null;

  const sortedSpots = useMemo(() => {
    if (!userLocation) return spots;
    return [...spots].sort((a, b) => {
      const distA = calculateDistance(userLocation, a.location);
      const distB = calculateDistance(userLocation, b.location);
      return distA - distB;
    });
  }, [spots, userLocation]);

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      {/* Modal Content */}
      <div className="relative bg-white w-full max-w-md h-[75vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-900">My Spots</h2>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wide mt-1">
              {spots.length} Recorded • Sorted by Distance
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 bg-slate-50 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
          {sortedSpots.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3">
              <div className="p-4 bg-slate-100 rounded-full">
                <MapPin size={32} className="opacity-30" />
              </div>
              <p className="text-sm font-medium">No spots recorded yet.</p>
            </div>
          ) : (
            sortedSpots.map((spot) => {
              const distance = userLocation 
                ? calculateDistance(userLocation, spot.location)
                : null;

              return (
                <button
                  key={spot.id}
                  onClick={() => {
                    onSelectSpot(spot);
                    onClose();
                  }}
                  className="w-full bg-white p-3 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-slate-100 flex items-center gap-4 hover:shadow-md transition-all active:scale-[0.99] group text-left"
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-slate-100 relative">
                    {spot.image ? (
                      <img src={spot.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                        <MapPin size={20} />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 py-1">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-slate-900 truncate pr-2 text-sm leading-tight group-hover:text-indigo-600 transition-colors">
                        {spot.name || "Unnamed Spot"}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-1 leading-relaxed opacity-80">
                      {spot.description || "No description"}
                    </p>
                    
                    <div className="flex items-center gap-2 mt-2">
                      {distance !== null && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-600 tracking-wide">
                          <Navigation size={10} className="mr-1" />
                          {formatDistance(distance)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
