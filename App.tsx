import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, List, Globe, Lock, User, LogOut } from 'lucide-react';
import { MapComponent } from './components/MapComponent';
import { WizardModal } from './components/WizardModal';
import { DetailModal } from './components/DetailModal';
import { SpotListModal } from './components/SpotListModal';
import { AuthModal } from './components/AuthModal';
import { Spot, WizardStep, WizardData, GeoLocation } from './types';

const STORAGE_KEY = 'spotlog_data_v1';
const AUTH_KEY = 'spotlog_auth_token';

// -- Seed Data Generators --

const generateSeedMySpots = (center: GeoLocation): Spot[] => {
  return [
    {
      id: 'seed-private-1',
      name: 'Secret Rooftop Access',
      description: 'Accessible via the side stairs. Amazing sunset view, nobody knows about this place.',
      image: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=80',
      location: { lat: center.lat + 0.0015, lng: center.lng + 0.001 },
      createdAt: Date.now() - 1000000,
      isPublic: false, // Private
    },
    {
      id: 'seed-public-1',
      name: 'Community Garden Bench',
      description: 'The light hits this bench perfectly at 4PM. Great for portraits.',
      image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80',
      location: { lat: center.lat - 0.001, lng: center.lng + 0.002 },
      createdAt: Date.now() - 500000,
      isPublic: true, // Public
    },
    {
      id: 'seed-private-2',
      name: 'Old Railway Tunnel',
      description: 'Spooky vibes, bring a flashlight. Good for long exposure.',
      image: 'https://images.unsplash.com/photo-1465447142348-e9952c393450?auto=format&fit=crop&w=800&q=80',
      location: { lat: center.lat + 0.002, lng: center.lng - 0.0015 },
      createdAt: Date.now() - 200000,
      isPublic: false, // Private
    }
  ];
};

const generateMockPublicSpots = (center: GeoLocation): Spot[] => {
  const mockData = [
    { 
      name: "City Plaza Fountain", 
      desc: "Popular spot for tourists, but the water reflection is nice.",
      img: "https://images.unsplash.com/photo-1517639493569-5666a780fd6c?auto=format&fit=crop&w=800&q=80"
    },
    { 
      name: "Neon Alleyway", 
      desc: "Cyberpunk vibes at night. Very crowded on weekends.",
      img: "https://images.unsplash.com/photo-1555685812-4b943f3e9942?auto=format&fit=crop&w=800&q=80" 
    },
    { 
      name: "Riverside Path", 
      desc: "Peaceful and open. Good for landscape shots.",
      img: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=800&q=80"
    },
    { 
      name: "Industrial Dock", 
      desc: "Rusty textures and massive cranes.",
      img: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=800&q=80"
    },
  ];

  return mockData.map((item, i) => ({
    id: `mock-public-${i}`,
    name: item.name,
    description: item.desc,
    image: item.img,
    location: {
      lat: center.lat + (Math.random() - 0.5) * 0.008,
      lng: center.lng + (Math.random() - 0.5) * 0.008,
    },
    createdAt: Date.now() - Math.random() * 10000000,
    isPublic: true,
  }));
};

const App: React.FC = () => {
  // -- Auth State --
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // -- State --
  const [mySpots, setMySpots] = useState<Spot[]>([]); // Local user spots
  const [mockPublicSpots, setMockPublicSpots] = useState<Spot[]>([]); // Fake spots from "others"
  const [userLocation, setUserLocation] = useState<GeoLocation | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  
  // Filter State: 'mine' = My Spots (All), 'public' = My Public + Other Public
  const [filterMode, setFilterMode] = useState<'mine' | 'public'>('mine');
  
  // Wizard State
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<WizardStep>(0);
  const [wizardData, setWizardData] = useState<WizardData>({
    name: '',
    image: null,
    description: '',
    isPublic: false,
  });

  // Detail View State
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  
  // List View State
  const [listOpen, setListOpen] = useState(false);

  const hasSeededRef = useRef(false);

  // -- Effects --

  // 1. Check Auth & Load Data
  useEffect(() => {
    // Check Auth
    const storedAuth = localStorage.getItem(AUTH_KEY);
    if (storedAuth === 'true') {
      setIsAuthenticated(true);
    }

    // Load Data
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Ensure legacy data has isPublic field (default to false for safety)
        const migrated = parsed.map((s: any) => ({ ...s, isPublic: s.isPublic ?? false }));
        setMySpots(migrated);
      } catch (e) {
        console.error("Failed to parse stored spots", e);
      }
    }
  }, []);

  // 2. Get User Location (Real-time)
  useEffect(() => {
    let watchId: number;

    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLoc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(newLoc);
          setIsMapLoaded(true);
        },
        (error) => {
          // Improve error logging
          console.warn(`Geolocation error (${error.code}): ${error.message}`);
          setIsMapLoaded(true);
        },
        { 
          enableHighAccuracy: true,
          maximumAge: 10000, // Relaxed from 0 to 10s
          timeout: 20000     // Relaxed from 10s to 20s
        }
      );
    } else {
      console.error("Geolocation is not supported by this browser.");
      setIsMapLoaded(true);
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  // 3. Seed Data & Mock Public Spots (Once location is found)
  useEffect(() => {
    if (userLocation && !hasSeededRef.current) {
      hasSeededRef.current = true;

      // Generate Mock "Others" Spots
      setMockPublicSpots(generateMockPublicSpots(userLocation));

      // Seed "My Spots" if empty (for testing)
      setMySpots(prev => {
        if (prev.length === 0) {
          return generateSeedMySpots(userLocation);
        }
        return prev;
      });
    }
  }, [userLocation]);

  // 4. Save Data when spots change
  useEffect(() => {
    if (mySpots.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mySpots));
    }
  }, [mySpots]);

  // -- Computed Data --
  const displayedSpots = useMemo(() => {
    if (filterMode === 'mine') {
      // Mine Mode: Show ALL my spots (Private + Public)
      return mySpots;
    } else {
      // Public Mode: Show My Public Spots + Other People's Public Spots
      const myPublic = mySpots.filter(s => s.isPublic);
      return [...myPublic, ...mockPublicSpots];
    }
  }, [filterMode, mySpots, mockPublicSpots]);

  // -- Handlers --

  const handleLogin = () => {
    localStorage.setItem(AUTH_KEY, 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
  };

  const startAddSpot = () => {
    setWizardData({ name: '', image: null, description: '', isPublic: false });
    setWizardStep(1);
    setWizardOpen(true);
  };

  const handleWizardUpdate = (newData: Partial<WizardData>) => {
    setWizardData(prev => ({ ...prev, ...newData }));
  };

  const handleWizardNext = () => {
    setWizardStep(prev => (prev < 4 ? prev + 1 : prev) as WizardStep);
  };

  const handleWizardSubmit = () => {
    if (!userLocation) {
      alert("Location not found. Cannot save spot.");
      return;
    }

    const newSpot: Spot = {
      id: crypto.randomUUID(),
      name: wizardData.name,
      description: wizardData.description,
      image: wizardData.image,
      location: { ...userLocation }, // Copy current location
      createdAt: Date.now(),
      isPublic: wizardData.isPublic,
    };

    setMySpots(prev => [...prev, newSpot]);
    setWizardOpen(false);
    setWizardStep(0);
  };

  return (
    <div className="relative w-full h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      
      {/* Auth Modal (Blocking) */}
      {!isAuthenticated && <AuthModal onLogin={handleLogin} />}

      {/* Map Layer */}
      <div className="absolute inset-0 z-0">
        {isMapLoaded && (
          <MapComponent 
            userLocation={userLocation} 
            spots={displayedSpots} 
            onSpotClick={setSelectedSpot}
          />
        )}
      </div>

      {/* Top Overlay: Logo / Title / Logout */}
      <div className="absolute top-6 left-6 z-[500] pointer-events-none flex items-center gap-3">
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-white/50 flex items-center gap-2 pointer-events-auto">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">SpotLog</h1>
          <span className="text-xs font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md uppercase tracking-wide">
            {filterMode === 'mine' ? 'My Spots' : 'Public Feed'}
          </span>
        </div>

        {/* Logout Button */}
        {isAuthenticated && (
          <button 
            onClick={handleLogout}
            className="pointer-events-auto bg-white/90 backdrop-blur-md p-2.5 rounded-full shadow-sm border border-white/50 text-slate-500 hover:text-red-500 hover:bg-red-50 transition-colors"
            title="Sign Out"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>

      {/* Main Controls - Hidden if not authenticated */}
      {isAuthenticated && !wizardOpen && !selectedSpot && !listOpen && (
        <>
          {/* Filter Toggle (Bottom Left) */}
          <div className="absolute bottom-8 left-6 z-[500] pointer-events-auto">
            <button
              onClick={() => setFilterMode(prev => prev === 'mine' ? 'public' : 'mine')}
              className="bg-white text-slate-900 p-4 rounded-full shadow-xl shadow-slate-900/10 hover:bg-slate-50 active:scale-95 transition-all flex items-center justify-center relative overflow-hidden group"
              aria-label="Toggle Filter"
            >
              <div className="relative w-6 h-6">
                <User className={`absolute inset-0 transition-all duration-300 ${filterMode === 'mine' ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-90'}`} />
                <Globe className={`absolute inset-0 transition-all duration-300 ${filterMode === 'public' ? 'opacity-100 rotate-0' : 'opacity-0 rotate-90'}`} />
              </div>
            </button>
          </div>

          {/* Record Button (Center) */}
          <div className="absolute bottom-8 left-0 right-0 z-[500] flex justify-center pointer-events-none">
            <button
              onClick={startAddSpot}
              className="pointer-events-auto group bg-slate-900 hover:bg-slate-800 text-white rounded-full p-4 shadow-xl shadow-slate-900/20 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2 px-6"
            >
              <Plus className="w-6 h-6" />
              <span className="font-medium">Record Spot</span>
            </button>
          </div>

          {/* List View Button (Bottom Right) */}
          <div className="absolute bottom-8 right-6 z-[500] pointer-events-auto">
             <button
              onClick={() => setListOpen(true)}
              className="bg-white text-slate-900 p-4 rounded-full shadow-xl shadow-slate-900/10 hover:bg-slate-50 active:scale-95 transition-all flex items-center justify-center"
              aria-label="View List"
            >
              <List className="w-6 h-6" />
            </button>
          </div>
        </>
      )}

      {/* Wizard Modal (Add Flow) */}
      <WizardModal
        isOpen={wizardOpen}
        step={wizardStep}
        data={wizardData}
        onUpdateData={handleWizardUpdate}
        onNext={handleWizardNext}
        onClose={() => setWizardOpen(false)}
        onSubmit={handleWizardSubmit}
      />

      {/* Detail Modal (View Flow) */}
      <DetailModal
        spot={selectedSpot}
        onClose={() => setSelectedSpot(null)}
      />

      {/* List Modal */}
      <SpotListModal
        isOpen={listOpen}
        onClose={() => setListOpen(false)}
        spots={displayedSpots}
        userLocation={userLocation}
        onSelectSpot={setSelectedSpot}
      />

    </div>
  );
};

export default App;