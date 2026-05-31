import { useEffect } from "react";
import { supabase } from "../lib/supabase.js";
import { RealtimeSignal } from "../lib/schemas.js";

export function useRealtimeChannel(
  tripId: string | undefined,
  onSignal: (signal: RealtimeSignal) => void
) {
  useEffect(() => {
    if (!tripId) return;

    // Connect to Supabase Broadcast socket workspace for current active trip
    const channel = supabase.channel(`trip:${tripId}`, {
      config: {
        broadcast: { self: true },
      },
    });

    channel
      .on("broadcast", { event: "weather_update" }, (payload) => {
        console.log("Realtime Weather Broadcast Triggered:", payload);
        const signal: RealtimeSignal = {
          weather: {
            condition: payload.payload?.condition || "Storm Warning",
            severity: payload.payload?.severity || "high",
          },
          flight_delay_minutes: null,
          closed_poi_ids: [],
        };
        onSignal(signal);
      })
      .on("broadcast", { event: "flight_update" }, (payload) => {
        console.log("Realtime Flight Delay Broadcast Triggered:", payload);
        const signal: RealtimeSignal = {
          weather: null,
          flight_delay_minutes: Number(payload.payload?.flight_delay_minutes) || 120,
          closed_poi_ids: [],
        };
        onSignal(signal);
      })
      .on("broadcast", { event: "poi_closed" }, (payload) => {
        console.log("Realtime POI Closure Broadcast Triggered:", payload);
        const signal: RealtimeSignal = {
          weather: null,
          flight_delay_minutes: null,
          closed_poi_ids: Array.isArray(payload.payload?.closed_poi_ids)
            ? payload.payload.closed_poi_ids
            : ["poi-1"],
        };
        onSignal(signal);
      })
      .subscribe((status) => {
        console.log(`Trip:${tripId} Socket listener established successfully:`, status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tripId, onSignal]);
}
