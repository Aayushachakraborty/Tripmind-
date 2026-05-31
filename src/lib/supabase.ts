import { createClient } from "@supabase/supabase-js";

// Safe loading of Supabase environments with clean console assertions
const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || "https://placeholder-project.supabase.co";
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy_anon_key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }
});
