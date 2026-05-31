import { Activity } from "../lib/schemas.js";

interface ActivityCardProps {
  activity: Activity;
  isReplanned?: boolean;
}

const CATEGORY_MAP: Record<string, { label: string; icon: string }> = {
  food: { label: "Food & Culinary", icon: "🍴" },
  transport: { label: "Transit & Travel", icon: "🚇" },
  attraction: { label: "Sightseeing", icon: "🏛️" },
  accommodation: { label: "Stays & Lodges", icon: "🏨" },
  experience: { label: "Immersive Activity", icon: "🎭" },
};

export function ActivityCard({ activity, isReplanned }: ActivityCardProps) {
  const categoryInfo = CATEGORY_MAP[activity.category] || { label: "Activity", icon: "✨" };
  const costLabel = activity.cost_usd === 0 ? "Free of cost" : `$${Math.round(activity.cost_usd)}`;

  return (
    <div
      className={`activity-card p-md radius-md flex-col gap-xs ${
        isReplanned ? "activity-replanned border-active" : ""
      }`}
      role="article"
      aria-label={`Activity: ${activity.name}, at ${activity.time}. Cost is ${costLabel}.`}
    >
      <div className="flex-row items-center justify-between">
        <span className="text-xs font-mono font-bold uppercase tracking-wider flex-row gap-xs items-center">
          <span>{categoryInfo.icon}</span>
          <span>{categoryInfo.label}</span>
        </span>
        <div className="flex-row items-center gap-sm">
          {isReplanned && (
            <span
              className="badge bg-active text-light text-xxs font-mono uppercase font-bold p-xxs radius-sm"
              aria-label="This activity was dynamically replanned in response to real-time events."
            >
              🔄 Replanned Buffer
            </span>
          )}
          <span
            className="text-xs font-mono font-medium"
            style={{ color: "var(--color-primary-variant)" }}
            aria-label={`Starts at ${activity.time}`}
          >
            ⏰ {activity.time}
          </span>
        </div>
      </div>

      <h4 className="text-md font-bold font-sans mt-xxs" style={{ color: "var(--color-text)" }}>
        {activity.name}
      </h4>

      <div className="flex-row items-center justify-between mt-xs border-top pt-xs">
        <span className="text-xs font-mono" style={{ color: "var(--color-muted)" }}>
          ⏱️ {Math.round(activity.duration_minutes)} mins
        </span>
        <span
          className="text-xs font-mono font-bold text-success"
          aria-label={`Cost is ${costLabel}`}
        >
          🏷️ {costLabel}
        </span>
      </div>

      {activity.dietary_options && activity.dietary_options.length > 0 && (
        <div className="flex-row items-center gap-xs flex-wrap mt-xs">
          <span className="text-xxs font-mono font-bold uppercase">Meals:</span>
          {activity.dietary_options.map((opt) => (
            <span
              key={opt}
              className="badge bg-surface text-primary border text-xxs px-xxs py-0 font-sans"
              style={{ borderRadius: "100px" }}
            >
              {opt}
            </span>
          ))}
        </div>
      )}

      {activity.accessibility_notes && (
        <div
          className="accessibility-block mt-xs p-xs text-xs radius-sm font-sans"
          role="note"
          aria-label="Accessibility accomodation log"
        >
          <span className="font-bold">♿ Accessibility Safe:</span> {activity.accessibility_notes}
        </div>
      )}

      {activity.alt_if_closed && (
        <div className="text-xxs font-mono mt-xs" style={{ color: "var(--color-muted)" }}>
          <span className="font-bold">🔄 Closure Backup:</span> {activity.alt_if_closed.name} (${Math.round(activity.alt_if_closed.cost_usd)})
        </div>
      )}
    </div>
  );
}
