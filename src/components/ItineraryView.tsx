import { PlanResponse } from "../lib/schemas.js";
import { ActivityCard } from "./ActivityCard.js";

interface ItineraryViewProps {
  planResponse: PlanResponse;
}

const SCORE_LABELS: Record<string, string> = {
  overall: "Overall Alignment 🎯",
  budget: "Budget Efficiency 💰",
  accessibility: "Accessibility Fit ♿",
  dietary: "Dietary Conformance 🌱",
  interests: "Interests Affinity ⭐",
  pace: "Pace Balance ⚡",
};

export function ItineraryView({ planResponse }: ItineraryViewProps) {
  const { itinerary, preference_match_score, reasoning, warnings, replanned_segments } = planResponse;

  return (
    <div id="tripmind-itinerary-view" className="itinerary-view flex-col gap-lg" role="region" aria-label="Generated travel itinerary">
      
      {/* Alert block for warnings with polite voice narration */}
      {warnings && warnings.length > 0 && (
        <div
          className="warnings-banner p-md radius-md bg-warning text-dark flex-col gap-xs"
          role="region"
          aria-live="polite"
          aria-label="Travel advisor safety notes"
        >
          <strong className="text-sm font-sans flex-row items-center gap-xs">
            ⚠️ Travel Engineering Advisory:
          </strong>
          <ul className="text-xs list-none pl-none m-none flex-col gap-xs">
            {warnings.map((warn, i) => (
              <li key={i} className="font-sans">
                • {warn}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Constraints Violations Section */}
      {itinerary.constraint_violations && itinerary.constraint_violations.length > 0 && (
        <div
          className="p-md radius-md bg-danger text-light flex-col gap-xs"
          role="alert"
          aria-live="assertive"
        >
          <strong className="text-sm font-sans flex-row items-center gap-xs">
            🚨 Active Constraint Violations:
          </strong>
          <p className="text-xs font-mono m-none">
            The neural engine was forced to breach constraints to provide physical routing:
          </p>
          <div className="flex-row gap-xs flex-wrap mt-xs">
            {itinerary.constraint_violations.map((violation, idx) => (
              <span key={idx} className="badge bg-light text-danger text-xxs font-mono uppercase font-bold p-xxs radius-sm">
                ❌ {violation.replace("_", " ")}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Grid: Header scorecard metrics and reasoning */}
      <div className="scorecard-grid">
        {/* Match Scoring Progress Bars */}
        <div className="card p-md radius-lg flex-col gap-md bg-surface">
          <h3 className="text-sm font-bold font-mono uppercase tracking-wider border-bottom pb-xs">
            Neural Preference Alignment Scores
          </h3>
          <div className="flex-col gap-sm">
            {Object.entries(preference_match_score).map(([key, value]) => {
              const roundedVal = Math.round(value);
              const barColor = roundedVal >= 80 ? "var(--color-success)" : roundedVal >= 50 ? "var(--color-primary-variant)" : "var(--color-danger)";
              return (
                <div key={key} className="flex-col gap-xxs" aria-label={`${SCORE_LABELS[key] || key}: ${roundedVal}%`}>
                  <div className="flex-row justify-between text-xs font-sans">
                    <span className="font-medium text-muted">{SCORE_LABELS[key] || key}</span>
                    <span className="font-bold font-mono">{roundedVal}%</span>
                  </div>
                  <div className="progress-bar-bg" style={{ height: "6px", width: "100%", background: "var(--color-border)", borderRadius: "100px", overflow: "hidden" }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        height: "100%",
                        width: `${roundedVal}%`,
                        backgroundColor: barColor,
                        transition: "width 0.4s cubic-bezier(0.1, 0.8, 0.25, 1)",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reasoning Details Card */}
        <div className="card p-md radius-lg flex-col bg-surface justify-between">
          <div>
            <h3 className="text-sm font-bold font-mono uppercase tracking-wider border-bottom pb-xs mb-xs">
              System Compromise Reasoning
            </h3>
            <p className="text-xs font-sans leading-relaxed" style={{ color: "var(--color-text)" }}>
              {reasoning}
            </p>
          </div>
          <div className="mt-md border-top pt-xs flex-row justify-between items-center">
            <span className="text-xs font-mono font-bold uppercase">Estimated Bill Sum:</span>
            <span className="text-lg font-mono font-bold text-success" aria-label={`Total trip cost: $${Math.round(itinerary.total_cost_usd)} USD`}>
              ${Math.round(itinerary.total_cost_usd)} USD
            </span>
          </div>
        </div>
      </div>

      {/* Itinerary Daily Mapping Layout */}
      <div className="flex-col gap-xl mt-md">
        <h3 className="text-lg font-bold font-sans tracking-tight">Daily Mapping Sequence</h3>
        
        <div className="days-stack flex-col gap-lg">
          {itinerary.days.map((day, dayIndex) => {
            const roundedDaySum = Math.round(day.day_cost_usd);
            return (
              <div
                key={dayIndex}
                className="day-container p-md border radius-lg bg-surface flex-col gap-sm"
                aria-label={`Day ${dayIndex + 1}: ${day.date}. Theme is ${day.theme}. Cost is $${roundedDaySum}`}
              >
                {/* Day Header details */}
                <div className="flex-row justify-between items-center border-bottom pb-xs flex-wrap gap-xs">
                  <div className="flex-col">
                    <span className="text-xxs font-mono uppercase font-bold tracking-widest text-muted">
                      Day {dayIndex + 1} • {day.date}
                    </span>
                    <h4 className="text-md font-bold font-sans">{day.theme}</h4>
                  </div>
                  <div className="flex-row items-center gap-sm">
                    <span className="text-xs font-mono font-bold text-success">
                      💰 ${roundedDaySum}
                    </span>
                  </div>
                </div>

                {/* Weather contingency alert for this day */}
                {day.weather_contingency && (
                  <div
                    className="weather-override p-xs radius-sm text-xs font-sans"
                    role="note"
                    aria-label="Daily weather contingencies notes"
                  >
                    ⛅ <strong>Day Weather Contingency:</strong> {day.weather_contingency}
                  </div>
                )}

                {/* List of activities */}
                <div className="activities-grid mt-xs">
                  {day.activities.map((act) => {
                    const isActReplanned =
                      Array.isArray(replanned_segments) && replanned_segments.includes(act.id);
                    const CardElement = ActivityCard as any;
                    return (
                      <CardElement
                        key={act.id}
                        activity={act}
                        isReplanned={isActReplanned}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
