import { z } from "zod";

// Zod schema for single activity alt backups
export const AltIfClosedSchema = z.object({
  name: z.string(),
  cost_usd: z.number().nonnegative(),
}).nullable();

// Zod schema for a single activity
export const ActivitySchema = z.object({
  id: z.string(),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Must be in HH:MM format"),
  duration_minutes: z.number().int().positive(),
  name: z.string().min(1),
  category: z.enum(["food", "transport", "attraction", "accommodation", "experience"]),
  cost_usd: z.number().nonnegative(),
  accessibility_notes: z.string().default("No specific notes."),
  dietary_options: z.array(z.string()).default([]),
  pace_level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  poi_id: z.string().nullable().default(null),
  alt_if_closed: AltIfClosedSchema.default(null),
});

// Zod schema for a day
export const DaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be in YYYY-MM-DD format"),
  theme: z.string(),
  activities: z.array(ActivitySchema),
  day_cost_usd: z.number().nonnegative(),
  weather_contingency: z.string().default(""),
});

// Zod schema for an Itinerary
export const ItinerarySchema = z.object({
  id: z.string(),
  days: z.array(DaySchema),
  total_cost_usd: z.number().nonnegative(),
  constraint_violations: z.array(z.string()).default([]),
});

// User preference Zod schema
export const PreferencesSchema = z.object({
  destination: z.string().min(2, "Destination must be at least 2 characters long"),
  dates: z.object({
    start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Start date must be YYYY-MM-DD"),
    end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "End date must be YYYY-MM-DD"),
  }).refine((dates) => new Date(dates.start) <= new Date(dates.end), {
    message: "Start date must be on or before end date",
    path: ["start"],
  }),
  budget: z.object({
    total_usd: z.number().int().positive("Total budget must be greater than 0"),
    per_day_usd: z.number().int().positive().optional(),
  }),
  dietary: z.array(z.string()).default([]),
  accessibility: z.array(z.string()).default([]),
  pace: z.enum(["relaxed", "moderate", "intense"]),
  interests: z.array(z.string()).min(1, "Select at least one interest field"),
  group: z.object({
    size: z.number().int().positive().default(1),
    type: z.enum(["solo", "couple", "family", "friends"]),
  }),
});

// Realtime dynamic signal Zod schema
export const RealtimeSignalSchema = z.object({
  weather: z.object({
    condition: z.string(),
    severity: z.enum(["low", "medium", "high"]),
  }).nullable().default(null),
  flight_delay_minutes: z.number().int().nullable().default(null),
  closed_poi_ids: z.array(z.string()).default([]),
});

// Response Score matching schema
export const MatchScoreSchema = z.object({
  overall: z.number().min(0).max(100),
  budget: z.number().min(0).max(100),
  accessibility: z.number().min(0).max(100),
  dietary: z.number().min(0).max(100),
  interests: z.number().min(0).max(100),
  pace: z.number().min(0).max(100),
});

// Complete response wrapper returned by the API
export const PlanResponseSchema = z.object({
  itinerary: ItinerarySchema,
  preference_match_score: MatchScoreSchema,
  reasoning: z.string(),
  replanned_segments: z.array(z.string()).nullable().default(null),
  warnings: z.array(z.string()).default([]),
});

export type AltIfClosed = z.infer<typeof AltIfClosedSchema>;
export type Activity = z.infer<typeof ActivitySchema>;
export type Day = z.infer<typeof DaySchema>;
export type Itinerary = z.infer<typeof ItinerarySchema>;
export type Preferences = z.infer<typeof PreferencesSchema>;
export type RealtimeSignal = z.infer<typeof RealtimeSignalSchema>;
export type MatchScore = z.infer<typeof MatchScoreSchema>;
export type PlanResponse = z.infer<typeof PlanResponseSchema>;
