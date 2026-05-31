import { RealtimeSignal } from "../lib/schemas.js";

interface RealtimeAlertProps {
  signal: RealtimeSignal | null;
  onReplan: () => void;
  onDismiss: () => void;
  isReplanning: boolean;
}

export function RealtimeAlert({ signal, onReplan, onDismiss, isReplanning }: RealtimeAlertProps) {
  if (!signal) return null;

  let summary = "";
  let icon = "⚠️";
  let alertClass = "alert-warning";

  if (signal.weather) {
    icon = "⛈️";
    summary = `Weather Change Alert: ${signal.weather.condition} (${signal.weather.severity} severity)`;
    if (signal.weather.severity === "high") {
      alertClass = "alert-danger";
    }
  } else if (signal.flight_delay_minutes) {
    icon = "✈️";
    summary = `Flight Delayed by ${Math.round(signal.flight_delay_minutes)} minutes! Impacting Day 1 arrival index.`;
    alertClass = "alert-danger";
  } else if (signal.closed_poi_ids && signal.closed_poi_ids.length > 0) {
    icon = "🔒";
    summary = `Venue Closure Alert: POI "${signal.closed_poi_ids.join(", ")}" is reported closed today!`;
    alertClass = "alert-warning";
  } else {
    // Default safe fallback if structure is empty
    return null;
  }

  return (
    <div
      className={`realtime-alert p-md radius-md mb-lg flex-row items-center justify-between gap-md ${alertClass}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex-row items-center gap-sm">
        <span className="text-xl" aria-hidden="true">
          {icon}
        </span>
        <div className="flex-col">
          <strong className="text-sm font-sans uppercase font-bold tracking-tight">
            Dynamic Interruption Detected
          </strong>
          <p className="text-xs font-mono m-none">{summary}</p>
        </div>
      </div>

      <div className="flex-row gap-xs items-center">
        <button
          type="button"
          onClick={onReplan}
          disabled={isReplanning}
          className="button button-secondary text-xs uppercase font-mono tracking-widest py-xs px-sm"
          aria-label={isReplanning ? "Re-adjusting trip coordinates" : "Trigger neural replanning"}
        >
          {isReplanning ? "Mapping Alternatives..." : "🔄 Optimize & Replan"}
        </button>

        <button
          type="button"
          onClick={onDismiss}
          className="dismiss-button p-xs cursor-pointer"
          aria-label="Dismiss real-time advisory warning banner"
          style={{ background: "transparent", border: "none", fontSize: "16px", color: "inherit" }}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
