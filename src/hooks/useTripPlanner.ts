import { useState } from "react";
import { supabase } from "../lib/supabase.js";
import { Preferences, PlanResponse, RealtimeSignal } from "../lib/schemas.js";

export function useTripPlanner() {
  const [plannerData, setPlannerData] = useState<PlanResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthToken = async (): Promise<string | null> => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || null;
  };

  const plan = async (preferences: Preferences) => {
    setIsLoading(true);
    setError(null);
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error("You must be authenticated to generate a trip itinerary.");
      }

      const response = await fetch("/api/plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(preferences)
      });

      if (!response.ok) {
        const errPayload = await response.json();
        throw new Error(errPayload.error || "An error occurred during travel itinerary planning.");
      }

      const result: PlanResponse = await response.json();
      setPlannerData(result);
      return result;
    } catch (err: any) {
      console.error("useTripPlanner plan error:", err);
      const msg = err.message || "Failed to finalize neural trip mapping.";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const replan = async (
    currentItinerary: any,
    realtimeSignals: RealtimeSignal,
    databaseId?: string
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const token = await getAuthToken();
      if (!token) {
        throw new Error("User session expired. Authenticate to replan.");
      }

      const response = await fetch("/api/replan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          current_itinerary: currentItinerary,
          realtime_signals: realtimeSignals,
          trip_id: databaseId
        })
      });

      if (!response.ok) {
        const errPayload = await response.json();
        throw new Error(errPayload.error || "Failed to partially adjust active itinerary.");
      }

      const result: PlanResponse = await response.json();
      setPlannerData(result);
      return result;
    } catch (err: any) {
      console.error("useTripPlanner replan error:", err);
      const msg = err.message || "Realtime replanning compromised.";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    plannerData,
    setPlannerData,
    isLoading,
    error,
    plan,
    replan
  };
}
