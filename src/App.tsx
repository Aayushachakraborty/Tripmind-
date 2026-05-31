import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase.js";
import { useTripPlanner } from "./hooks/useTripPlanner.js";
import { useRealtimeChannel } from "./hooks/useRealtimeChannel.js";
import { PreferenceForm } from "./components/PreferenceForm.js";
import { ItineraryView } from "./components/ItineraryView.js";
import { RealtimeAlert } from "./components/RealtimeAlert.js";
import { RealtimeSignal } from "./lib/schemas.js";

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [email, setEmail] = useState<string>("");
  const [magicLinkSent, setMagicLinkSent] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Core travel planners hooks
  const { plannerData, setPlannerData, isLoading: isPlanning, error: plannerError, plan, replan } = useTripPlanner();

  // Active realtime alert state
  const [activeSignal, setActiveSignal] = useState<RealtimeSignal | null>(null);
  const [isReplanning, setIsReplanning] = useState<boolean>(false);

  // Monitor Auth session state
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Wire Supabase Realtime Broadcast signals
  // Itinerary database id is extracted after planning completes
  const activeTripDatabaseId = plannerData?.itinerary?.database_id;

  useRealtimeChannel(activeTripDatabaseId, (signal: RealtimeSignal) => {
    console.log("Real-time signals ingested inside App context:", signal);
    setActiveSignal(signal);
  });

  // Authenticate user via Magic Link OTP
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) throw error;
      setMagicLinkSent(true);
    } catch (err: any) {
      console.error("Magic link dispatch collapsed:", err);
      setAuthError(err.message || "Failed to trigger magic link authentication.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Sign out handler
  const handleLogout = async () => {
    await supabase.auth.signOut();
    setPlannerData(null);
    setActiveSignal(null);
    setMagicLinkSent(false);
  };

  // Trigger dynamic replanning handler
  const handleReplanTrigger = async () => {
    if (!plannerData?.itinerary || !activeSignal) return;
    setIsReplanning(true);
    try {
      await replan(
        plannerData.itinerary,
        activeSignal,
        activeTripDatabaseId
      );
      // Dismiss the banner upon successful optimized calculation
      setActiveSignal(null);
    } catch (err: any) {
      console.error("Partial updating failover error:", err);
    } finally {
      setIsReplanning(false);
    }
  };

  // Help developers simulate socket broadcast messages directly to the active channel
  const handleSimulateBroadcast = async (type: "weather" | "flight" | "closure") => {
    if (!activeTripDatabaseId) {
      alert("Please map/generate a trip first to initialize a Realtime broadcast session channel!");
      return;
    }

    const channel = supabase.channel(`trip:${activeTripDatabaseId}`);
    
    if (type === "weather") {
      await channel.send({
        type: "broadcast",
        event: "weather_update",
        payload: { condition: "Extreme Heavy Rainstorm & Typhoon", severity: "high" },
      });
    } else if (type === "flight") {
      await channel.send({
        type: "broadcast",
        event: "flight_update",
        payload: { flight_delay_minutes: 120 },
      });
    } else if (type === "closure") {
      // Find the first poi_id in itinerary or fall back to poi-arpege-dining
      let poiId = "poi-arpege-dining";
      if (plannerData?.itinerary?.days?.[0]?.activities?.[0]?.poi_id) {
        poiId = plannerData.itinerary.days[0].activities[0].poi_id;
      }
      await channel.send({
        type: "broadcast",
        event: "poi_closed",
        payload: { closed_poi_ids: [poiId] },
      });
    }
  };

  // Unsubscribe / start over
  const handleStartOver = () => {
    setPlannerData(null);
    setActiveSignal(null);
  };

  return (
    <div className="app-container min-h-screen flex-col" style={{ paddingBottom: "80px" }}>
      {/* Upper Navigation Header */}
      <header className="header flex-row items-center justify-between p-md border-bottom bg-surface">
        <div className="flex-row items-center gap-sm">
          <span className="logo-icon text-xl" role="img" aria-label="Logo Icon">🧠</span>
          <div className="flex-col">
            <h1 className="logo-text text-md font-bold font-sans tracking-tight m-none">TripMind</h1>
            <span className="text-xxs font-mono text-muted uppercase">Travel Experience Engine</span>
          </div>
        </div>

        {session && (
          <div className="flex-row items-center gap-md">
            <span className="text-xs font-mono font-medium text-muted hide-mobile">
              👤 {session.user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="button button-secondary text-xs uppercase tracking-wider py-xs px-sm"
              aria-label="Sign out of current account"
            >
              Sign Out
            </button>
          </div>
        )}
      </header>

      {/* Main Container Workspace */}
      <main className="main-content flex-col p-lg w-full max-w-7xl mx-auto flex-grow">
        
        {/* Authentication Card Grid */}
        {!session ? (
          <div className="auth-wrapper flex-col items-center justify-center py-xl" style={{ margin: "auto" }}>
            <div className="card p-lg radius-lg flex-col gap-md max-w-md w-full bg-surface">
              <div className="text-center flex-col items-center gap-xs">
                <span className="text-xl">✈️</span>
                <h2 className="text-lg font-bold font-sans tracking-tight">Access Your Travel Engine</h2>
                <p className="text-xs font-sans text-muted">
                  Log in securely with an OTP magic link to manage maps, preserve routes, and listen to real-time events.
                </p>
              </div>

              {magicLinkSent ? (
                <div className="alert-warning p-md radius-md text-center text-sm font-sans flex-col gap-xs" role="status">
                  <strong>📨 Magic Link Dispatched!</strong>
                  <span>Check <em>{email}</em> for a sign-in email. Keep this tab open to complete the flow.</span>
                  <button
                    onClick={() => setMagicLinkSent(false)}
                    className="button button-secondary text-xs mt-xs"
                  >
                    Use different email
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLogin} className="flex-col gap-sm">
                  {authError && (
                    <div className="alert bg-danger text-light p-xs text-xs radius-sm font-mono" role="alert">
                      Error: {authError}
                    </div>
                  )}

                  <div className="flex-col gap-xxs">
                    <label htmlFor="auth-email" className="text-xs font-bold uppercase font-mono tracking-wider">
                      Email Address
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      className="input font-sans"
                      placeholder="e.g. pilot@tripmind.ai"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="button button-primary w-full mt-xs"
                  >
                    {authLoading ? "Accessing Secure Gateway..." : "Request OTP Magic Link 📨"}
                  </button>
                </form>
              )}

              <div className="border-top pt-xs text-center">
                <p className="text-xxs font-mono text-muted">
                  TripMind uses encrypted cryptographic sessions verified securely via Supabase Auth services.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Logged In Workspaces panel */
          <div className="flex-col gap-md">
            
            {/* Realtime channel signals alert bar */}
            <RealtimeAlert
              signal={activeSignal}
              onReplan={handleReplanTrigger}
              onDismiss={() => setActiveSignal(null)}
              isReplanning={isReplanning}
            />

            {plannerError && (
              <div className="alert bg-danger text-light p-md radius-md flex-col gap-xs" role="alert">
                <strong>Planning Exception Intercepted:</strong>
                <p className="text-xs font-mono m-none">{plannerError}</p>
              </div>
            )}

            {!plannerData ? (
              /* Preference Forms entry screen */
              <div className="card p-md radius-lg bg-surface">
                <PreferenceForm onSubmit={plan} isLoading={isPlanning} />
              </div>
            ) : (
              /* Display Generated Itinerary Screen */
              <div className="flex-col gap-md">
                <div className="flex-row justify-between items-center bg-surface p-sm border radius-md flex-wrap gap-xs">
                  <div className="flex-col">
                    <span className="text-xxs font-mono uppercase font-bold text-muted">Active Journey Plan</span>
                    <h2 className="text-md font-bold font-sans">
                      🗺️ Destination Map: {plannerData.itinerary.destination}
                    </h2>
                  </div>
                  <button
                    onClick={handleStartOver}
                    className="button button-secondary text-xs uppercase py-xs px-sm"
                    aria-label="Disconnect active path and start a new travel layout"
                  >
                    🗺️ New Search
                  </button>
                </div>

                <ItineraryView planResponse={plannerData} />

                {/* Developer Simulation Control block */}
                <div className="card p-md radius-lg bg-surface mt-lg border-active flex-col gap-sm">
                  <div className="flex-col gap-xxs">
                    <h3 className="text-sm font-bold font-mono uppercase tracking-wider text-primary m-none">
                      🛠️ Real-time Signal Simulation Dock
                    </h3>
                    <p className="text-xs font-sans text-muted leading-relaxed">
                      Use this dock to simulate events arriving over the Supabase Real-time socket channel (<b>{`trip:${activeTripDatabaseId}`}</b>). When clicked, a broadcast message will be dispatched. Your browser's channel listener will instantly catch it and render the interactive Replan Banner banner at the top of the interface!
                    </p>
                  </div>
                  <div className="flex-row gap-sm flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleSimulateBroadcast("weather")}
                      className="button button-secondary text-xxs font-mono"
                    >
                      ☔ Ingest Rainstorm Threat (Weather Alert)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSimulateBroadcast("flight")}
                      className="button button-secondary text-xxs font-mono"
                    >
                      ✈️ Ingest 2-Hour Flight Delay (Transit Shift)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSimulateBroadcast("closure")}
                      className="button button-secondary text-xxs font-mono"
                    >
                      🔒 Ingest Core POI Closure (Alternative Swift Swap)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Humble Footer footer */}
      <footer className="footer text-center py-md" style={{ marginTop: "auto", borderTop: "1px solid var(--color-border)" }}>
        <p className="text-xxs font-mono text-muted m-none">
          TripMind • Engineered on Real-time Neural Operations. Built with Gemini 3.5 & Supabase Core.
        </p>
      </footer>
    </div>
  );
}
