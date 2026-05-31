// src/lib/gemini.ts - Configuration and System prompts interface
// All actual execution occurs server-side in our Express API routes to protect the GEMINI_API_KEY.

export interface GeminiConfig {
  model: string;
  temperature: number;
  maxOutputTokens: number;
}

export const GEMINI_CONFIG: GeminiConfig = {
  model: "gemini-3.5-flash", // Standard high-performance, cost-effective Flash model
  temperature: 0.3,
  maxOutputTokens: 2048,
};

// System instructions constant for reference in UI if needed
export const SYSTEM_PROMPT_VERSION = "2.0";
