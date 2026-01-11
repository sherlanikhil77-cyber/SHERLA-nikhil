
import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Users, Wallet, Plus, Download, Share2, Shield, Settings, Compass, Map as MapIcon, Bookmark, Plane, ExternalLink } from 'lucide-react';
import { VibeType, Destination, TripPlan, TravelDocument } from './types';
import { generateItinerary, generateLocationImage } from './services/geminiService';
import VibePicker from './components/VibePicker';
import ItineraryCard from './components/ItineraryCard';
import BudgetChart from './components/BudgetChart';
import { TRAVEL_MODES } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'discover' | 'plan' | 'vault' | 'my-trips'>('discover');
  const [discoveredDestinations, setDiscoveredDestinations] = useState<Destination[]>([]);
  const [selectedVibe, setSelectedVibe] = useState<VibeType | null>(null);
  const [itinerary, setItinerary] = useState<TripPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [destinationImages, setDestinationImages] = useState<Record<string, string>>({});
  const [activityImages, setActivityImages] = useState<Record<string, string>>({});

  // Planning state
  const [planParams, setPlanParams] = useState({
    source: '',
    destination: '',
    duration: 3,
    travelers: 2,
    budget: 'Standard' as 'Budget' | 'Standard' | 'Luxury',
  });

  const handleDiscoveryResults = (results: Destination[], vibe: VibeType) => {
    setDiscoveredDestinations(results || []);
    setSelectedVibe(vibe);
    // Auto-scroll to results
    setTimeout(() => {
      document.getElementById('discovery-results')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const getMakeMyTripFlightUrl = (source: string, dest: string) => {
    // Basic search URL structure for MakeMyTrip
    return `https://www.makemytrip.com/flight/search?itinerary=${encodeURIComponent(source)}-${encodeURIComponent(dest)}-${new Date().toISOString().split('T')[0].split('-').reverse().join('/')}&tripType=O&paxType=A-1&intl=false&cabinClass=E`;
  };

  const handleGeneratePlan = async (destName?: string) => {
    const targetDest = destName || planParams.destination;
    if (!targetDest) return;

    setLoading(true);
    setActivityImages({}); // Reset activity images
    
    try {
      const plan = await generateItinerary({
        ...planParams,
        destination: targetDest,
        vibe: selectedVibe || 'Adventure',
      });
      
      if (!plan || !plan.itinerary) {
        throw new Error("Received empty plan from AI");
      }

      setItinerary(plan);
      setActiveTab('plan');
      
      // 1. Generate main destination image
      generateLocationImage(targetDest).then(img => {
        if (img) setDestinationImages(prev => ({ ...prev, [targetDest]: img }));
      });

      // 2. Generate images for each activity sequentially to avoid rate limits
      const allActivities = (plan.itinerary || []).flatMap(day => day.activities || []);
      
      const generateAllImages = async () => {
        for (const activity of allActivities) {
          try {
            const img = await generateLocationImage(activity.location || activity.title, targetDest);
            if (img) {
              setActivityImages(prev => ({ ...prev, [activity.title]: img }));
            }
            // Small delay between requests to respect rate limits
            await new Promise(r => setTimeout(r, 1000));
          } catch (err) {
            console.warn(`Skipping image for ${activity.title} due to repeated failures`);
          }
        }
      };

      generateAllImages();

    } catch (error) {
      console.error("Failed to generate plan:", error);
      alert("Something went wrong while generating your voyage. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'plan', label: 'Trip Planner', icon: MapIcon },
    { id: 'my-trips', label: 'My Voyages', icon: Bookmark },
    { id: 'vault', label: 'Doc Vault', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-violet-500/30 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center neon-glow">
              <Compass className="text-white w-5 h-5" />
            </div>
            <h1 className="font-display font-bold text-xl tracking-tight">VIBE<span className="text-violet-500">VOYAGE</span></h1>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${activeTab === tab.id ? 'text-violet-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </nav>

          <button className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-full text-xs font-bold hover:bg-slate-800 transition-colors flex items-center gap-2">
            <Plus className="w-3 h-3" />
            New Trip
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Discovery Section */}
        {activeTab === 'discover' && (
          <div className="space-y-16 animate-in fade-in duration-700">
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <h2 className="text-5xl md:text-6xl font-display font-bold leading-tight">
                Where does your <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">soul want to go?</span>
              </h2>
              <p className="text-slate-400 text-lg">Tell us your vibe, and we'll handle the discovery. Personalized destinations picked by AI based on your travel mood.</p>
            </div>

            <VibePicker onSelectDestinations={handleDiscoveryResults} />

            {discoveredDestinations.length > 0 && (
              <div id="discovery-results" className="space-y-8 scroll-mt-24">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-display font-bold">Recommended for <span className="text-violet-400">{selectedVibe}</span></h3>
                </div>
                <div className="grid md:grid-cols-3 gap-6">
                  {discoveredDestinations.map((dest, i) => (
                    <div key={i} className="group bg-slate-900/50 rounded-2xl border border-slate-800 overflow-hidden hover:border-violet-500/50 transition-all">
                      <div className="h-48 bg-slate-800 relative overflow-hidden">
                        <img 
                          src={`https://picsum.photos/seed/${encodeURIComponent(dest.name)}/600/400`} 
                          alt={dest.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                        />
                        <div className="absolute top-4 left-4 px-3 py-1 bg-violet-600 rounded-full text-[10px] font-bold uppercase tracking-wider">
                          {dest.vibe}
                        </div>
                      </div>
                      <div className="p-6 space-y-4">
                        <div>
                          <h4 className="text-xl font-bold mb-1">{dest.name}</h4>
                          <p className="text-sm text-slate-400 line-clamp-2">{dest.description}</p>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {dest.bestTimeToVisit}</span>
                          <span className="flex items-center gap-1"><Wallet className="w-3 h-3" /> ₹{dest.estimatedCostPerDay}/day</span>
                        </div>
                        <button 
                          onClick={() => {
                            setPlanParams(prev => ({ ...prev, destination: dest.name }));
                            handleGeneratePlan(dest.name);
                          }}
                          className="w-full py-3 bg-violet-600 hover:bg-violet-700 rounded-xl font-bold text-sm transition-all active:scale-95 neon-glow"
                        >
                          Plan this Voyage
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Planning Section */}
        {activeTab === 'plan' && (
          <div className="grid lg:grid-cols-3 gap-12 animate-in slide-in-from-bottom-4 duration-700">
            {/* Planner Form */}
            <div className="lg:col-span-1 space-y-8">
              <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 space-y-6">
                <h3 className="text-xl font-display font-bold flex items-center gap-2">
                  <Settings className="w-5 h-5 text-violet-400" />
                  Trip Parameters
                </h3>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Leaving From</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-600" />
                      <input 
                        type="text" 
                        value={planParams.source}
                        onChange={(e) => setPlanParams({ ...planParams, source: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-1 ring-violet-500 outline-none"
                        placeholder="Current City"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Going To</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-slate-600" />
                      <input 
                        type="text" 
                        value={planParams.destination}
                        onChange={(e) => setPlanParams({ ...planParams, destination: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-1 ring-violet-500 outline-none"
                        placeholder="Destination"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">Days</label>
                      <input 
                        type="number" 
                        min="1"
                        value={planParams.duration}
                        onChange={(e) => setPlanParams({ ...planParams, duration: parseInt(e.target.value) })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-sm focus:ring-1 ring-violet-500 outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase">Travelers</label>
                      <input 
                        type="number" 
                        min="1"
                        value={planParams.travelers}
                        onChange={(e) => setPlanParams({ ...planParams, travelers: parseInt(e.target.value) })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-sm focus:ring-1 ring-violet-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Budget Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Budget', 'Standard', 'Luxury'] as const).map(b => (
                        <button
                          key={b}
                          onClick={() => setPlanParams({ ...planParams, budget: b })}
                          className={`py-2 px-1 rounded-lg text-[10px] font-bold uppercase transition-all ${planParams.budget === b ? 'bg-violet-600 text-white' : 'bg-slate-950 text-slate-500 border border-slate-800 hover:border-slate-600'}`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4">
                    <button 
                      onClick={() => handleGeneratePlan()}
                      disabled={loading || !planParams.destination}
                      className="w-full py-3 bg-white text-black hover:bg-slate-200 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {loading ? 'Crunching data...' : 'Regenerate Itinerary'}
                    </button>
                  </div>
                </div>
              </div>

              {itinerary && itinerary.budgetBreakdown && (
                <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 space-y-6">
                  <h3 className="text-xl font-display font-bold flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-emerald-400" />
                    Estimated Budget
                  </h3>
                  <BudgetChart data={itinerary.budgetBreakdown} />
                  <div className="pt-4 border-t border-slate-800">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 text-sm">Total Estimation</span>
                      <span className="text-2xl font-display font-bold text-emerald-400">₹{itinerary.budgetBreakdown?.total || 0}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Itinerary Results */}
            <div className="lg:col-span-2 space-y-8">
              {!itinerary && !loading && (
                <div className="h-[600px] flex flex-col items-center justify-center text-center space-y-4 bg-slate-900/20 border border-dashed border-slate-800 rounded-3xl">
                  <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center text-slate-600">
                    <MapIcon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold">No Voyage Planned Yet</h3>
                  <p className="text-slate-500 max-w-sm">Use the form or discover destinations to generate your personalized AI itinerary.</p>
                </div>
              )}

              {loading && (
                <div className="h-[600px] flex flex-col items-center justify-center space-y-6">
                  <div className="relative w-24 h-24">
                    <div className="absolute inset-0 border-4 border-violet-500/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-violet-600 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <div className="text-center">
                    <h3 className="text-xl font-bold animate-pulse">Consulting the Oracle...</h3>
                    <p className="text-slate-500">Finding the best local spots and optimizing routes.</p>
                  </div>
                </div>
              )}

              {itinerary && !loading && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="relative h-72 rounded-3xl overflow-hidden border border-slate-800">
                    <img 
                      src={destinationImages[itinerary.destination] || `https://picsum.photos/seed/${encodeURIComponent(itinerary.destination)}/1200/400`} 
                      className="w-full h-full object-cover" 
                      alt={itinerary.destination} 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
                    <div className="absolute bottom-6 left-8 right-8 flex items-end justify-between">
                      <div>
                        <div className="px-2 py-0.5 bg-violet-600 rounded-md text-[10px] font-bold uppercase w-fit mb-2">{itinerary.vibe}</div>
                        <h2 className="text-4xl font-display font-bold">{itinerary.destination}</h2>
                        <p className="text-slate-300 text-sm">From {itinerary.source} • {itinerary.durationDays} Days • {itinerary.travelers} Persons</p>
                      </div>
                      <div className="flex gap-2">
                        <a 
                          href={getMakeMyTripFlightUrl(itinerary.source, itinerary.destination)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-white text-black rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-slate-200 transition-all active:scale-95"
                        >
                          <Plane className="w-4 h-4" />
                          Book Flights
                        </a>
                        <button className="p-3 bg-slate-900/80 backdrop-blur rounded-xl border border-slate-800 hover:bg-slate-800 transition-all">
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="absolute top-4 right-4 text-[10px] text-slate-400 font-medium bg-black/40 px-2 py-1 rounded backdrop-blur">
                      Source: AI Visualization • Search Pexels for more
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {TRAVEL_MODES.map(mode => (
                      <div key={mode.name} className="bg-slate-900/40 p-4 rounded-2xl border border-slate-800 flex flex-col items-center gap-2 group hover:border-slate-700 transition-all cursor-pointer">
                        <div className={`${mode.color} transition-transform group-hover:scale-110`}>
                          {mode.icon}
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{mode.name}</span>
                        <span className="text-xs font-medium text-slate-400">Available</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-12">
                    {(itinerary.itinerary || []).map(day => (
                      <ItineraryCard 
                        key={day.day} 
                        dayData={day} 
                        activityImages={activityImages}
                        destination={itinerary.destination}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Vault Section */}
        {activeTab === 'vault' && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in-95 duration-500">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-display font-bold">Document Vault</h2>
                <p className="text-slate-400 text-sm">Encrypted storage for your vital travel docs.</p>
              </div>
              <button className="px-6 py-3 bg-violet-600 rounded-xl font-bold text-sm flex items-center gap-2 neon-glow">
                <Plus className="w-4 h-4" />
                Upload New
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {[
                { name: 'Passport - India', type: 'Identification', status: 'active', date: 'Oct 24, 2023' },
                { name: 'Trip Insurance - Zurich', type: 'Insurance', status: 'active', date: 'Jan 12, 2024' },
                { name: 'Boarding Pass - Indigo', type: 'Transport', status: 'expired', date: 'May 05, 2023' },
              ].map((doc, idx) => (
                <div key={idx} className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 flex items-center justify-between group hover:border-violet-500/30 transition-all cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-950 flex items-center justify-center text-slate-500 group-hover:text-violet-400 transition-colors">
                      <Shield className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold">{doc.name}</h4>
                      <p className="text-xs text-slate-500">{doc.type} • Updated {doc.date}</p>
                    </div>
                  </div>
                  <div className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${doc.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                    {doc.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Trips Section */}
        {activeTab === 'my-trips' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <h2 className="text-3xl font-display font-bold">Your Voyages</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: 'Goa Weekend', vibe: 'Relaxation', date: 'Dec 2023', travelers: 4, cost: '₹14,000' },
                { name: 'Manali Trek', vibe: 'Adventure', date: 'Oct 2023', travelers: 2, cost: '₹22,500' }
              ].map((trip, idx) => (
                <div key={idx} className="bg-slate-900/50 rounded-2xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-all group">
                  <div className="h-32 bg-slate-800 relative">
                    <img src={`https://picsum.photos/seed/${encodeURIComponent(trip.name)}/500/200`} className="w-full h-full object-cover opacity-50" alt="" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <h4 className="font-bold text-lg">{trip.name}</h4>
                      <p className="text-xs text-slate-400">{trip.date}</p>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold uppercase">
                        <Users className="w-3 h-3" /> {trip.travelers}
                      </div>
                      <div className="text-[10px] text-violet-400 font-bold uppercase tracking-widest">{trip.vibe}</div>
                    </div>
                    <div className="text-sm font-bold text-emerald-400">{trip.cost}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer / Mobile Nav */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-md border-t border-slate-800 px-6 py-4">
        <div className="flex items-center justify-between">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center gap-1 transition-all ${activeTab === tab.id ? 'text-violet-400 scale-110' : 'text-slate-500'}`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-bold uppercase">{tab.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
};

export default App;
