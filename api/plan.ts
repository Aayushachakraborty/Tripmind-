import { Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";
import { PreferencesSchema } from "../src/lib/schemas.js";

// Initialize Server-side Supabase client
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export const SYSTEM_PROMPT = `You are TripMind, an advanced travel experience engine.
Your sole job is to generate and return a highly detailed, personalized travel itinerary in JSON.
You must NEVER output any introductory text, outro text, markdown code blocks, or explanations outside the JSON response.

CONSTRAINTS PRIORITY HIERARCHY:
You must resolve compromises in this strict order:
1. BUDGET: Stay strictly within total_cost_usd under the specified budget. total_cost_usd is the absolute mathematical sum of all day_cost_usd across all days.
2. ACCESSIBILITY: Fully satisfy all physical and environmental accommodations first. Replace venues that violate these with notes in warnings.
3. DIETARY: Every food activity/meal MUST explicitly present meal options accommodating the user's dietary restrictions.
4. PACE: relaxed = 1-2 activities active per day (pace_level 1 or 2); moderate = 3-4 activities; intense = 5+ activities.
5. INTERESTS: Maximize selection fitting interests.
6. GROUP TYPE: Tailor activity selection appropriately (e.g., child-friendly if family, social if friends, romantic if couple).

JSON STRUCTURE TO RETURN:
{
  "itinerary": {
    "id": "string-uuid-or-unique-slug",
    "days": [
      {
        "date": "YYYY-MM-DD",
        "theme": "string descriptive day focus",
        "activities": [
          {
            "id": "string-unique-activity-id",
            "time": "HH:MM",
            "duration_minutes": number,
            "name": "string location/activity name",
            "category": "food" | "transport" | "attraction" | "accommodation" | "experience",
            "cost_usd": number,
            "accessibility_notes": "string detailing exactly how accessibility is handled",
            "dietary_options": ["string", "string"],
            "pace_level": 1 | 2 | 3,
            "poi_id": "string-unique-poi-identifier",
            "alt_if_closed": {
              "name": "string default immediate alternative",
              "cost_usd": number
            }
          }
        ],
        "day_cost_usd": number,
        "weather_contingency": "string detailing what to do if high severity weather occurs"
      }
    ],
    "total_cost_usd": number,
    "constraint_violations": []
  },
  "preference_match_score": {
    "overall": number,
    "budget": number,
    "accessibility": number,
    "dietary": number,
    "interests": number,
    "pace": number
  },
  "reasoning": "string explanation of trade-off decisions made",
  "replanned_segments": null,
  "warnings": []
}

Rules:
- Numbers in cost_usd, day_cost_usd, and total_cost_usd must be valid numbers (no floating points with lots of decimals, round them).
- Make sure activities match the destination perfectly.
- Ensure day_cost_usd is mathematically correct (the exact sum of activity costs for that day).
- Ensure total_cost_usd is mathematically correct (the exact sum of day_cost_usd of all days).
- Set "constraint_violations" as an array (e.g. ["budget_exceeded"] or ["accessibility_compromise"]) only if you had to breach a rule in order to generate a valid plan, otherwise keep it as an empty array [].
`;

export default async function handler(req: Request, res: Response) {
  // 1. Verify User JWT Authentication
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid authorization header. Please authenticate." });
  }

  const token = authHeader.split(" ")[1];
  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

  if (authError || !user) {
    return res.status(401).json({ error: `Authentication failed: ${authError?.message || "Invalid JWT Session"}` });
  }

  // 2. Validate request input with Zod
  const validationResult = PreferencesSchema.safeParse(req.body);
  if (!validationResult.success) {
    return res.status(400).json({
      error: "Validation error on requested preferences",
      details: validationResult.error.format()
    });
  }

  const preferencesInput = validationResult.data;

  // 3. Setup Gemini SDK client
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server environment." });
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

    const userPromptText = `
    Generate a full-journey itinerary matching:
    Destination: ${preferencesInput.destination}
    Start Date: ${preferencesInput.dates.start}
    End Date: ${preferencesInput.dates.end}
    Total Budget USD: ${preferencesInput.budget.total_usd}
    Dietary Restrictions: ${JSON.stringify(preferencesInput.dietary)}
    Accessibility Accommodations: ${JSON.stringify(preferencesInput.accessibility)}
    Pace Intensity: ${preferencesInput.pace}
    User Interests: ${JSON.stringify(preferencesInput.interests)}
    Group: size ${preferencesInput.group.size}, type: ${preferencesInput.group.type}

    Remember to strictly adhere to the constraints hierarchy and output exactly the requested JSON layout. Ensure math correctness for activity, day, and total costs.
    `;

    // 4. Generate content from Gemini-3.5-flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPromptText,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.3,
        maxOutputTokens: 2048
      }
    });

    const fullResponseText = response.text;
    if (!fullResponseText) {
      throw new Error("No response returned from TripMind neural planner.");
    }

    const payload = JSON.parse(fullResponseText.trim());

    // 5. Save generated trip to Supabase trips table
    const { data: tripData, error: dbError } = await supabaseAdmin
      .from("trips")
      .insert({
        user_id: user.id,
        destination: preferencesInput.destination,
        data: payload
      })
      .select()
      .single();

    if (dbError) {
      console.error("Failed to commit trip itinerary into database:", dbError);
      // Even if database save fails, we should return the generated itinerary to ensure usability
      return res.json({
        ...payload,
        warning: "Itinerary generated successfully, but database backup failed.",
        db_error: dbError.message
      });
    }

    // Attach trip database record details to response so state knows the dynamic trip ID
    if (payload.itinerary) {
      payload.itinerary.database_id = tripData.id;
    }

    return res.json(payload);

  } catch (error: any) {
    console.error("Trip planners failed:", error);
    return res.status(500).json({
      error: "Failed to generate your personalized itinerary due to a neural planning interruption.",
      details: error.message || error
    });
  }
}
