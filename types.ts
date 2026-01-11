
export type VibeType = 'Adventure' | 'Relaxation' | 'Spiritual' | 'Nature' | 'Food & Culture';

export interface Destination {
  name: string;
  description: string;
  bestTimeToVisit: string;
  highlights: string[];
  vibe: VibeType;
  estimatedCostPerDay: number;
}

export interface Activity {
  time: string;
  title: string;
  description: string;
  location: string;
  cost: number;
}

export interface ItineraryDay {
  day: number;
  activities: Activity[];
}

export interface BudgetBreakdown {
  transport: number;
  accommodation: number;
  food: number;
  activities: number;
  total: number;
}

export interface TripPlan {
  id: string;
  source: string;
  destination: string;
  startDate: string;
  durationDays: number;
  travelers: number;
  budgetType: 'Budget' | 'Standard' | 'Luxury';
  currency: string;
  itinerary: ItineraryDay[];
  budgetBreakdown: BudgetBreakdown;
  vibe: VibeType;
}

export interface TravelDocument {
  id: string;
  type: string;
  name: string;
  uploadedAt: string;
  status: 'active' | 'expired';
}
