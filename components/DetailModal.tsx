import React from 'react';
import { X, MapPin, Calendar, Navigation } from 'lucide-react';
import { Spot } from '../types';

interface DetailModalProps {
  spot: Spot | null;
  onClose: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({ spot, onClose }) => {
  if (!spot) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-white/60 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative bg-white w-full max-w-2xl max-h-[85vh] rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/20 hover:bg-black/40 text-white p-2 rounded-full backdrop-blur-md transition-colors"
        >
          <X size={20} />
        </button>

        {/* Image Header */}
        <div className="h-64 sm:h-80 w-full bg-slate-100 shrink-0 relative">
           {spot.image ? (
             <img src={spot.image} alt={spot.name} className="w-full h-full object-cover" />
           ) : (
             <div className="w-full h-full flex items-center justify-center text-slate-400">
               No Image Available
             </div>
           )}
           <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-black/70 to-transparent" />
           <h2 className="absolute bottom-6 left-6 text-3xl font-bold text-white tracking-tight text-shadow-sm">
             {spot.name}
           </h2>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 overflow-y-auto">
          
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg text-slate-600 text-sm font-medium">
              <MapPin size={14} />
              {spot.location.lat.toFixed(5)}, {spot.location.lng.toFixed(5)}
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg text-slate-600 text-sm font-medium">
              <Calendar size={14} />
              {new Date(spot.createdAt).toLocaleDateString()}
            </div>
          </div>

          <div className="prose prose-slate max-w-none">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-2">Description</h3>
            <p className="text-slate-600 leading-relaxed text-lg">
              {spot.description}
            </p>
          </div>

           {/* Footer / Actions */}
           <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center">
              <span className="text-xs text-slate-400">ID: {spot.id.slice(0, 8)}</span>
              <button 
                 onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${spot.location.lat},${spot.location.lng}`, '_blank')}
                 className="inline-flex items-center gap-2 text-slate-900 font-semibold hover:underline"
              >
                <Navigation size={16} />
                Open in Maps
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
