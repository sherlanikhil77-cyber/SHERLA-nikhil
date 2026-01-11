
import React from 'react';
import { VIBES } from '../constants';
import { VibeType, Destination } from '../types';
import { discoverDestinations } from '../services/geminiService';

interface VibePickerProps {
  onSelectDestinations: (dest: Destination[], vibe: VibeType) => void;
}

const VibePicker: React.FC<VibePickerProps> = ({ onSelectDestinations }) => {
  const [loading, setLoading] = React.useState<VibeType | null>(null);

  const handleVibeClick = async (vibe: VibeType) => {
    setLoading(vibe);
    try {
      const results = await discoverDestinations(vibe);
      onSelectDestinations(results, vibe);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {VIBES.map((vibe) => (
        <button
          key={vibe.type}
          onClick={() => handleVibeClick(vibe.type)}
          disabled={!!loading}
          className={`group relative p-6 rounded-2xl border border-slate-800 bg-slate-900/50 hover:bg-slate-800/80 transition-all duration-300 text-left overflow-hidden ${loading === vibe.type ? 'ring-2 ring-violet-500' : ''}`}
        >
          <div className={`p-3 rounded-lg w-fit mb-4 ${vibe.color} bg-opacity-20 text-white group-hover:scale-110 transition-transform`}>
            {vibe.icon}
          </div>
          <h3 className="font-display font-bold text-lg mb-1">{vibe.type}</h3>
          <p className="text-xs text-slate-400 leading-tight">{vibe.description}</p>
          
          {loading === vibe.type && (
            <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </button>
      ))}
    </div>
  );
};

export default VibePicker;
