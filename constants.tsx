
import React from 'react';
import { Compass, Palmtree, Flame, Leaf, Coffee, MapPin, Calendar, Users, Wallet, Bus, Plane, Train, Car } from 'lucide-react';
import { VibeType } from './types';

export const VIBES: { type: VibeType; icon: React.ReactNode; color: string; description: string }[] = [
  { type: 'Adventure', icon: <Compass className="w-6 h-6" />, color: 'bg-orange-500', description: 'Thrilling experiences and exploration' },
  { type: 'Relaxation', icon: <Palmtree className="w-6 h-6" />, color: 'bg-blue-500', description: 'Peaceful stays and spa getaways' },
  { type: 'Spiritual', icon: <Flame className="w-6 h-6" />, color: 'bg-purple-500', description: 'Temples, meditation and soul searching' },
  { type: 'Nature', icon: <Leaf className="w-6 h-6" />, color: 'bg-green-500', description: 'Mountains, forests and wildlife' },
  { type: 'Food & Culture', icon: <Coffee className="w-6 h-6" />, color: 'bg-red-500', description: 'Local cuisines and historical sites' },
];

export const TRAVEL_MODES = [
  { name: 'Train', icon: <Train className="w-5 h-5" />, color: 'text-blue-400' },
  { name: 'Flight', icon: <Plane className="w-5 h-5" />, color: 'text-indigo-400' },
  { name: 'Bus', icon: <Bus className="w-5 h-5" />, color: 'text-emerald-400' },
  { name: 'Private Car', icon: <Car className="w-5 h-5" />, color: 'text-orange-400' },
];
