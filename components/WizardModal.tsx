import React, { useState, useRef } from 'react';
import { Camera, Upload, MapPin, Sparkles, Loader2, Check, Globe, Lock } from 'lucide-react';
import { WizardData, WizardStep } from '../types';
import { generateSpotDescription } from '../services/geminiService';

interface WizardModalProps {
  isOpen: boolean;
  step: WizardStep;
  data: WizardData;
  onUpdateData: (data: Partial<WizardData>) => void;
  onNext: () => void;
  onClose: () => void;
  onSubmit: () => void;
}

export const WizardModal: React.FC<WizardModalProps> = ({
  isOpen,
  step,
  data,
  onUpdateData,
  onNext,
  onClose,
  onSubmit,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || step === 0) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateData({ image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateDescription = async () => {
    if (!data.image) return;
    setIsGenerating(true);
    try {
      const desc = await generateSpotDescription(data.image);
      onUpdateData({ description: desc });
    } catch (e) {
      console.error(e);
      alert("Failed to generate description");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center sm:items-center pointer-events-none">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm pointer-events-auto" onClick={onClose} />

      {/* Modal Card */}
      <div className="bg-white w-full max-w-md m-4 mb-8 sm:m-0 rounded-3xl shadow-2xl overflow-hidden pointer-events-auto transform transition-all duration-300 ease-out animate-in slide-in-from-bottom-4 fade-in">
        
        {/* Progress Bar */}
        <div className="h-1.5 bg-gray-100 w-full">
          <div 
            className="h-full bg-slate-900 transition-all duration-300 ease-out" 
            style={{ width: `${(step / 4) * 100}%` }} 
          />
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center gap-2 mb-6 text-slate-400 text-xs sm:text-sm font-medium uppercase tracking-wider overflow-hidden">
            {step === 1 && <><MapPin className="w-4 h-4 shrink-0" /> <span>Location Name</span></>}
            {step === 2 && <><Camera className="w-4 h-4 shrink-0" /> <span>Capture View</span></>}
            {step === 3 && <><Sparkles className="w-4 h-4 shrink-0" /> <span>Details</span></>}
            {step === 4 && <><Globe className="w-4 h-4 shrink-0" /> <span>Privacy</span></>}
          </div>

          {/* Step 1: Name */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-2xl font-semibold text-slate-900">Name this spot</h2>
              <input
                type="text"
                autoFocus
                placeholder="e.g. Hidden Alley Sunset"
                value={data.name}
                onChange={(e) => onUpdateData({ name: e.target.value })}
                className="w-full text-lg border-b-2 border-slate-200 focus:border-slate-900 outline-none py-2 bg-transparent transition-colors placeholder:text-slate-300"
              />
            </div>
          )}

          {/* Step 2: Photo */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-2xl font-semibold text-slate-900">Upload photo</h2>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`
                  relative w-full aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden
                  ${data.image ? 'border-transparent' : 'border-slate-300 hover:border-slate-500 hover:bg-slate-50'}
                `}
              >
                {data.image ? (
                  <img src={data.image} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="text-center p-4">
                    <div className="bg-slate-100 p-3 rounded-full inline-flex mb-3">
                      <Upload className="w-6 h-6 text-slate-600" />
                    </div>
                    <p className="text-slate-500 font-medium">Tap to upload</p>
                    <p className="text-xs text-slate-400 mt-1">JPG, PNG</p>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* Step 3: Description */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-slate-900">Description</h2>
                {data.image && (
                  <button
                    onClick={handleGenerateDescription}
                    disabled={isGenerating}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full hover:bg-indigo-100 transition-colors disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    AI Assist
                  </button>
                )}
              </div>
              <textarea
                placeholder="Describe the lighting, best time to visit..."
                value={data.description}
                onChange={(e) => onUpdateData({ description: e.target.value })}
                rows={4}
                className="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-slate-200 outline-none resize-none text-slate-700"
              />
            </div>
          )}

          {/* Step 4: Privacy */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <h2 className="text-2xl font-semibold text-slate-900">Who can see this?</h2>
              
              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={() => onUpdateData({ isPublic: true })}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    data.isPublic 
                      ? 'border-slate-900 bg-slate-50 shadow-sm' 
                      : 'border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className={`p-3 rounded-full ${data.isPublic ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Public</h3>
                    <p className="text-xs text-slate-500">Visible to everyone on the map</p>
                  </div>
                  {data.isPublic && <Check className="w-5 h-5 ml-auto text-slate-900" />}
                </button>

                <button
                  onClick={() => onUpdateData({ isPublic: false })}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    !data.isPublic 
                      ? 'border-slate-900 bg-slate-50 shadow-sm' 
                      : 'border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className={`p-3 rounded-full ${!data.isPublic ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Private</h3>
                    <p className="text-xs text-slate-500">Only visible to you</p>
                  </div>
                  {!data.isPublic && <Check className="w-5 h-5 ml-auto text-slate-900" />}
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-8 flex justify-end">
            {step < 4 ? (
              <button
                onClick={onNext}
                disabled={(step === 1 && !data.name) || (step === 2 && !data.image)}
                className="bg-slate-900 text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-slate-200 hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Continue
              </button>
            ) : (
               <button
                onClick={onSubmit}
                className="bg-slate-900 text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-slate-200 hover:bg-green-600 transition-all active:scale-95 flex items-center gap-2"
              >
                <Check className="w-4 h-4" /> Share Spot
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};