
import React from 'react';
import { PRESETS } from '../constants';
import { MarketplaceType } from '../types';
import { CheckCircle2, Clock } from 'lucide-react';

interface MarketplacePresetsProps {
  selected: MarketplaceType;
  onSelect: (id: MarketplaceType) => void;
}

export const MarketplacePresets: React.FC<MarketplacePresetsProps> = ({ selected, onSelect }) => {
  // Simulating status - in a real app, this might come from an API health check
  const getStatus = (id: MarketplaceType) => {
    // Just for visual variety in the demo, let's say all are online
    return { status: 'Available', online: true };
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {PRESETS.map((preset) => {
        const { status, online } = getStatus(preset.id);
        const isSelected = selected === preset.id;
        
        return (
          <button
            key={preset.id}
            onClick={() => onSelect(preset.id)}
            className={`group flex flex-col items-center p-4 rounded-xl transition-all duration-300 border-2 relative overflow-hidden ${
              isSelected
                ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                : 'bg-slate-800/40 border-slate-700/50 hover:border-slate-500 hover:bg-slate-800/60'
            }`}
          >
            {/* AI Status Indicator */}
            <div className="absolute top-2 right-2 flex items-center gap-1.5 px-1.5 py-0.5 rounded-full bg-slate-900/60 border border-slate-700/50 backdrop-blur-sm">
              <div className={`w-1.5 h-1.5 rounded-full ${online ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`}></div>
              <span className="text-[7px] font-black uppercase tracking-tighter text-slate-400">
                {status}
              </span>
            </div>

            <span className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">
              {preset.icon}
            </span>
            
            <div className="flex items-center gap-1 mb-1">
              <span className={`font-black text-xs tracking-tighter uppercase ${isSelected ? 'text-blue-400' : 'text-slate-200'}`}>
                {preset.name}
              </span>
              {isSelected && <CheckCircle2 className="w-3 h-3 text-blue-500" />}
            </div>

            <p className="text-[9px] font-medium text-slate-500 leading-tight text-center max-w-[120px]">
              {preset.description}
            </p>

            {/* Subtle bottom progress bar style line for selected */}
            {isSelected && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500"></div>
            )}
          </button>
        );
      })}
    </div>
  );
};
