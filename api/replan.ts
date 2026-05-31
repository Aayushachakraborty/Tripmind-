import { Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import { ItinerarySchema, RealtimeSignalSchema } from "../src/lib/schemas.js";

// Initialize Supabase admin
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export const REPLAN_SYSTEM_PROMPT = `You are the TripMind Real-time Replanning Engine.
You process an active travel itinerary alongside a list of real-time signals (e.g. storms, flight delays, closed venues) and adjust ONLY the segments strictly affected by the disturbance.

Rules:
1. Preserve all activities and days unaffected by the issue. Maintain their original structures, prices, accessibility notes, and IDs.
2. For closed POIs specified in "closed_poi_ids":
   - Find the activity with matching "poi_id" (or that name).
   - Swap its details with its "alt_if_closed" value if it exists, or create a similar suitable attraction if no alt is pre-defined.
   - List the modified activity's ID in the "replanned_segments" array. Do NOT replan the whole day or change other activities.
3. For weather severity "high" (e.g., heavy rain, blizzards):
   - Locate outdoor activities (e.g., parks, tours, open plazas, outdoor views) on the days of the trip.
   - Relocate or replace them with indoor museums, indoor dining, covered galleries, or indoor entertainment centers.
   - Add a descriptive notice to the day's "weather_contingency" field.
   - List the modified activity IDs in "replanned_segments".
4. For flight_delay_minutes > 60:
   - Apply only to Day 1 of the itinerary.
   - Shift the activities of Day 1 forward accordingly (e.g., if delayed by 120 minutes, shift the start times list out by 2 hours, or adjust/remove activities that are no longer accessible if they clash with night hours).
   - List affected activity IDs in "replanned_segments".
5. For weather severity "medium" or "low":
   - Do NOT replace activities, but write a constructive warning in the day's "weather_contingency" stating safety advice.
6. The mathematical sum of "day_cost_usd" and "total_cost_usd" must be correctly rounded and updated if any price changes of swapped activities occurred.

You must return EXACTLY the same JSON structure as the regular planner, detailing:
- The updated "itinerary": with the modified days and activities.
- A "replanned_segments": containing string IDs of the changed activities (e.g., ["act-2", "act-4"]). Do NOT return null.
- Modified / added items in the "warnings" list describing the changes.
- Recalculated scores reflecting any compromises or revisions.

Return ONLY pure valid JSON. No prose, no markdown codeblocks. 
`;

export default async function handler(req: Request, res: Response) {
  // 1. Verify User JWT Auth
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid authorization token" });
  }

  const token = authHeader.split(" ")[1];
  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

  if (authError || !user) {
    return res.status(401).json({ error: `Authentication failed: ${authError?.message || "Invalid JWT Session"}` });
  }

  // 2. Validate body structures using Zod
  const { current_itinerary, realtime_signals, trip_id } = req.body;

  const itineraryValidation = ItinerarySchema.safeParse(current_itinerary);
  const signalsValidation = RealtimeSignalSchema.safeParse(realtime_signals);

  if (!itineraryValidation.success || !signalsValidation.success) {
    return res.status(400).json({
      error: "Input validation error for itinerary or realtime signals",
      itinerary_errors: itineraryValidation.success ? null : itineraryValidation.error.format(),
      signals_errors: signalsValidation.success ? null : signalsValidation.error.format(),
    });
  }

  const validItinerary = itineraryValidation.data;
  const validSignals = signalsValidation.data;

  // 3. Initialize Gemini
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server." });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });

    const promptText = `
    Apply this realtime signal block:
    SIGNALS: ${JSON.stringify(validSignals)}
    
    To this current itinerary:
    ITINERARY: ${JSON.stringify(validItinerary)}

    Perform precision replanning and update affected segments only. Return the complete updated JSON document.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: REPLAN_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.3,
        maxOutputTokens: 2048
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response output from Neural Replanner.");
    }

    const payload = JSON.parse(textOutput.trim());

    // 4. Update the saved trip in Supabase (if trip_id is provided)
    if (trip_id) {
      const { error: updateError } = await supabaseAdmin
        .from("trips")
        .update({ data: payload })
        .eq("id", trip_id)
        .eq("user_id", user.id);

      if (updateError) {
        console.error("Failed to update database with replanned itinerary:", updateError);
      } else {
        if (payload.itinerary) {
          payload.itinerary.database_id = trip_id;
        }
      }
    }

    return res.json(payload);

  } catch (error: any) {
    console.error("Trip replanning failed:", error);
    return res.status(500).json({
      error: "Dynamic replanner failed to restructure the activities safely.",
      details: error.message || error
    });
  }
}
