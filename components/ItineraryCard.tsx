
import React from 'react';
import { ItineraryDay } from '../types';
import { Clock, MapPin, Image as ImageIcon, ExternalLink, Ticket } from 'lucide-react';

interface ItineraryCardProps {
  dayData: ItineraryDay;
  activityImages: Record<string, string>;
  destination: string;
}

const ItineraryCard: React.FC<ItineraryCardProps> = ({ dayData, activityImages, destination }) => {
  const getPexelsUrl = (query: string) => `https://www.pexels.com/search/${encodeURIComponent(query)}/`;
  
  return (
    <div className="relative pl-8 border-l border-slate-800 pb-12 last:pb-0">
      <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-violet-600 border-4 border-slate-950 neon-glow" />
      <div className="mb-6">
        <h3 className="text-2xl font-display font-bold text-violet-400">Day {dayData.day}</h3>
      </div>
      
      <div className="space-y-8">
        {dayData.activities.map((activity, idx) => {
          const imageUrl = activityImages[activity.title];
          
          return (
            <div key={idx} className="bg-slate-900/40 rounded-2xl border border-slate-800 hover:border-violet-500/50 transition-all overflow-hidden group">
              <div className="flex flex-col md:flex-row">
                {/* Activity Image */}
                <div className="md:w-1/3 h-48 md:h-auto bg-slate-800 relative overflow-hidden shrink-0">
                  {imageUrl ? (
                    <img 
                      src={imageUrl} 
                      alt={activity.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-2">
                      <ImageIcon className="w-8 h-8 animate-pulse" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Finding Visual...</span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 px-2 py-1 bg-slate-950/60 backdrop-blur-md rounded text-[10px] font-bold text-slate-300">
                    {activity.time}
                  </div>
                  <a 
                    href={getPexelsUrl(activity.location || activity.title)} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="absolute bottom-2 right-2 p-1.5 bg-slate-950/60 backdrop-blur-md rounded text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    title="View on Pexels"
                  >
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Activity Content */}
                <div className="p-5 md:p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </div>
                    <h4 className="text-xl font-bold mb-2 group-hover:text-violet-400 transition-colors">{activity.title}</h4>
                    <p className="text-sm text-slate-400 mb-4 leading-relaxed">{activity.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/50">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-xs text-violet-400 font-medium bg-violet-400/5 px-2 py-1 rounded-md">
                        <MapPin className="w-3.5 h-3.5" />
                        {activity.location}
                      </div>
                      <div className="text-sm font-bold text-emerald-400 bg-emerald-400/5 px-2 py-1 rounded-md">
                        ₹{activity.cost}
                      </div>
                    </div>
                    
                    <a 
                      href={`https://www.makemytrip.com/activities/search?city=${encodeURIComponent(destination)}&searchText=${encodeURIComponent(activity.title)}`}
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-[10px] font-bold uppercase bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg transition-colors"
                    >
                      <Ticket className="w-3 h-3 text-orange-400" />
                      Check Tickets
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ItineraryCard;
