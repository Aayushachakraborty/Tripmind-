export type PaceType = "relaxed" | "moderate" | "intense";
export type GroupType = "solo" | "couple" | "family" | "friends";
export type ActivityCategory = "food" | "transport" | "attraction" | "accommodation" | "experience";

export interface BudgetPreferences {
  total_usd: number;
  per_day_usd: number;
}

export interface GroupPreferences {
  size: number;
  type: GroupType;
}

export interface Preferences {
  budget: BudgetPreferences;
  dietary: string[];
  accessibility: string[];
  pace: PaceType;
  interests: string[];
  group: GroupPreferences;
}

export interface WeatherSignal {
  condition: string;
  severity: "low" | "medium" | "high";
}

export interface RealtimeSignals {
  weather?: WeatherSignal | null;
  flight_delay_minutes?: number | null;
  closed_poi_ids?: string[] | null;
}

export interface TravelInput {
  mode: "plan" | "replan" | "score";
  destination: string;
  dates: {
    start: string;
    end: string;
  };
  preferences: Preferences;
  realtime_signals?: RealtimeSignals | null;
  current_itinerary?: Itinerary | null;
}

export interface AltActivity {
  name: string;
  cost_usd: number;
}

export interface Activity {
  id: string;
  time: string; // "HH:MM"
  duration_minutes: number;
  name: string;
  category: ActivityCategory;
  cost_usd: number;
  accessibility_notes: string;
  dietary_options: string[];
  pace_level: 1 | 2 | 3;
  poi_id: string | null;
  alt_if_closed: AltActivity | null;
}

export interface ItineraryDay {
  date: string; // "YYYY-MM-DD"
  theme: string;
  activities: Activity[];
  day_cost_usd: number;
  weather_contingency: string;
}

export interface Itinerary {
  id: string;
  destination: string;
  total_cost_usd: number;
  constraint_violations: string[];
  days: ItineraryDay[];
}

export interface PreferenceMatchScore {
  overall: number; // 0-100
  budget: number;
  accessibility: number;
  dietary: number;
  interests: number;
  pace: number;
}

export interface TravelOutput {
  itinerary: Itinerary;
  preference_match_score: PreferenceMatchScore;
  reasoning: string;
  replanned_segments: string[] | null;
  warnings: string[];
}
