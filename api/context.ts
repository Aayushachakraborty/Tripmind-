import { Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { PreferencesSchema } from "../src/lib/schemas.js";

// Initialize Supabase admin
const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export default async function handler(req: Request, res: Response) {
  // 1. Verify User JWT Auth
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing or invalid authorization headers" });
  }

  const token = authHeader.split(" ")[1];
  const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);

  if (authError || !user) {
    return res.status(401).json({ error: `Authentication failed: ${authError?.message || "Invalid JWT Session"}` });
  }

  // 2. Validate input preferences payload with Zod
  const validationResult = PreferencesSchema.safeParse(req.body);
  if (!validationResult.success) {
    return res.status(400).json({
      error: "Input preference format validation failed",
      details: validationResult.error.format()
    });
  }

  const validPreferences = validationResult.data;

  try {
    // 3. Upsert preferences targeting user_id unique index
    const { data: upsertedData, error: dbError } = await supabaseAdmin
      .from("preferences")
      .upsert({
        user_id: user.id,
        data: validPreferences,
        created_at: new Date().toISOString()
      }, {
        onConflict: "user_id"
      })
      .select()
      .single();

    if (dbError) {
      throw dbError;
    }

    return res.json({
      success: true,
      data: upsertedData.data,
      message: "Personal travel profile saved in cloud database successfully."
    });

  } catch (error: any) {
    console.error("Context synchronization database crash:", error);
    return res.status(500).json({
      error: "Failed to persist user preferences in Supabase.",
      details: error.message || error
    });
  }
}
