import React, { useState } from "react";
import { Preferences } from "../lib/schemas.js";
import { useConstraintValidator } from "../hooks/useConstraintValidator.js";

interface PreferenceFormProps {
  onSubmit: (preferences: Preferences) => void;
  isLoading: boolean;
  preloadPreferences?: Preferences | null;
}

const DIETARY_OPTIONS = [
  { value: "vegetarian", label: "Vegetarian 🥦" },
  { value: "vegan", label: "Vegan 🌱" },
  { value: "gluten-free", label: "Gluten-Free 🌾" },
  { value: "halal", label: "Halal 🥙" },
  { value: "kosher", label: "Kosher 🥪" },
  { value: "dairy-free", label: "Dairy-Free 🥛" },
  { value: "nut-free", label: "Nut-Free 🥜" },
];

const ACCESSIBILITY_OPTIONS = [
  { value: "wheelchair", label: "Wheelchair Accessible ♿" },
  { value: "low_noise", label: "Low Noise / Quiet Venues 🔇" },
  { value: "no_steps", label: "No Stairs / Steps-Free 🛗" },
  { value: "visual_guides", label: "Visual Guides / High Contrast 👁️" },
  { value: "hearing_loop", label: "Hearing Induction Loop 🦻" },
];

const INTEREST_OPTIONS = [
  { value: "history", label: "History & Landmarks 🏛️" },
  { value: "arts", label: "Museums & Fine Art 🎨" },
  { value: "food", label: "Local Culinary & Gastronomy 🍷" },
  { value: "nature", label: "Nature Walks & Hiking ⛰️" },
  { value: "beaches", label: "Beaches & Relaxation 🏖️" },
  { value: "shopping", label: "Local Artisan Shopping 🛍️" },
  { value: "adventure", label: "Adrenaline & Action 🏄" },
  { value: "architecture", label: "Scenic Architecture 🏰" },
];

export function PreferenceForm({ onSubmit, isLoading, preloadPreferences }: PreferenceFormProps) {
  // Setup forms state matching initial or preloaded preferences
  const [destination, setDestination] = useState(preloadPreferences?.destination || "");
  const [startDate, setStartDate] = useState(preloadPreferences?.dates?.start || "");
  const [endDate, setEndDate] = useState(preloadPreferences?.dates?.end || "");
  const [totalBudget, setTotalBudget] = useState<number>(preloadPreferences?.budget?.total_usd || 1500);
  const [pace, setPace] = useState<"relaxed" | "moderate" | "intense">(preloadPreferences?.pace || "moderate");
  const [groupSize, setGroupSize] = useState<number>(preloadPreferences?.group?.size || 1);
  const [groupType, setGroupType] = useState<"solo" | "couple" | "family" | "friends">(preloadPreferences?.group?.type || "solo");

  // Selected multi-choice sets
  const [dietary, setDietary] = useState<string[]>(preloadPreferences?.dietary || []);
  const [accessibility, setAccessibility] = useState<string[]>(preloadPreferences?.accessibility || []);
  const [interests, setInterests] = useState<string[]>(preloadPreferences?.interests || ["food", "history"]);

  const { validate, validationErrors } = useConstraintValidator();

  const handleMultiSelectToggle = (
    item: string,
    currentList: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    if (currentList.includes(item)) {
      setList(currentList.filter((x) => x !== item));
    } else {
      setList([...currentList, item]);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const rawPayload: any = {
      destination,
      dates: {
        start: startDate,
        end: endDate,
      },
      budget: {
        total_usd: Number(totalBudget),
        per_day_usd: undefined,
      },
      dietary,
      accessibility,
      pace,
      interests,
      group: {
        size: Number(groupSize),
        type: groupType,
      },
    };

    if (validate(rawPayload)) {
      onSubmit(rawPayload);
    }
  };

  return (
    <form
      id="tripmind-preference-form"
      className="preference-form flex-col gap-lg"
      onSubmit={handleFormSubmit}
      aria-label="Trip preferences form"
      role="form"
    >
      <div className="form-header">
        <h2 className="text-xl font-bold font-sans tracking-tight">Configure Your Neural Travel Mapper</h2>
        <p className="text-sm font-sans" style={{ color: "var(--color-muted)" }}>
          Input your travel coordinates. Our engine ensures safety, accessibility, and strict constraint prioritisation.
        </p>
      </div>

      {validationErrors && (
        <div
          className="alert bg-danger text-light flex-col p-md radius-md"
          role="alert"
          aria-live="assertive"
        >
          <strong className="text-sm font-sans">Fix validation errors before generating logic:</strong>
          <ul className="text-xs list-none pl-none flex-col gap-xs mt-xs">
            {Object.entries(validationErrors).map(([field, message]) => (
              <li key={field} className="font-mono">
                • {field.toUpperCase()}: {message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Row 1: Destination and Dates */}
      <div className="form-grid">
        <div className="flex-col gap-xs w-full">
          <label htmlFor="destination" className="text-xs font-bold uppercase font-mono tracking-wider">
            Destination <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            id="destination"
            type="text"
            className="input font-sans"
            placeholder="e.g. Kyoto, Japan"
            required
            aria-required="true"
            aria-label="Destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>

        <div className="flex-col gap-xs w-full">
          <label htmlFor="startDate" className="text-xs font-bold uppercase font-mono tracking-wider">
            Start Date <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            id="startDate"
            type="date"
            className="input font-mono"
            required
            aria-required="true"
            aria-label="Trip start date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="flex-col gap-xs w-full">
          <label htmlFor="endDate" className="text-xs font-bold uppercase font-mono tracking-wider">
            End Date <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            id="endDate"
            type="date"
            className="input font-mono"
            required
            aria-required="true"
            aria-label="Trip end date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {/* Row 2: Budget, Group Info, and Pace */}
      <div className="form-grid">
        <div className="flex-col gap-xs w-full">
          <label htmlFor="totalBudget" className="text-xs font-bold uppercase font-mono tracking-wider">
            Total Budget (USD) <span className="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            id="totalBudget"
            type="number"
            min="100"
            step="50"
            className="input font-medium font-mono"
            required
            aria-required="true"
            aria-label="Total budget in US dollars"
            value={totalBudget}
            onChange={(e) => setTotalBudget(Number(e.target.value))}
          />
        </div>

        <div className="flex-col gap-xs w-full">
          <label htmlFor="groupSize" className="text-xs font-bold uppercase font-mono tracking-wider">
            Group Size
          </label>
          <input
            id="groupSize"
            type="number"
            min="1"
            className="input font-mono"
            aria-label="Number of travelers"
            value={groupSize}
            onChange={(e) => {
              const val = Number(e.target.value);
              setGroupSize(val);
              if (val > 1 && groupType === "solo") {
                setGroupType("friends");
              } else if (val === 1) {
                setGroupType("solo");
              }
            }}
          />
        </div>

        <div className="flex-col gap-xs w-full">
          <label htmlFor="groupType" className="text-xs font-bold uppercase font-mono tracking-wider">
            Group Dynamic
          </label>
          <select
            id="groupType"
            className="input font-sans"
            aria-label="Compromise type of travel companions"
            value={groupType}
            onChange={(e) => setGroupType(e.target.value as any)}
          >
            <option value="solo">Solo Traveler</option>
            <option value="couple">Couple / Anniversary</option>
            <option value="friends">Friends Reunion</option>
            <option value="family">Family/Kids Vacation</option>
          </select>
        </div>
      </div>

      {/* Pace Selection (Radio buttons) */}
      <fieldset className="flex-col gap-xs border-none p-none m-none">
        <legend className="text-xs font-bold uppercase font-mono tracking-wider">
          Travel Velocity (Pace)
        </legend>
        <div className="flex-row gap-lg" role="radiogroup" aria-label="Select trip velocity pace.">
          {(["relaxed", "moderate", "intense"] as const).map((pType) => (
            <label key={pType} className="flex-row items-center gap-xs cursor-pointer text-sm font-sans capitalize">
              <input
                type="radio"
                name="pace"
                value={pType}
                checked={pace === pType}
                onChange={() => setPace(pType)}
                aria-label={`Pace ${pType}`}
              />
              {pType}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Grid: Multi-select choices */}
      <div className="flex-col gap-md">
        <fieldset className="p-none border-none flex-col gap-xs">
          <legend className="text-xs font-bold uppercase font-mono tracking-wider">
            Interests & Highlights (Select multiple)
          </legend>
          <div className="multi-grid" role="group" aria-label="Interests checkboxes">
            {INTEREST_OPTIONS.map((opt) => {
              const active = interests.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleMultiSelectToggle(opt.value, interests, setInterests)}
                  className={`chip ${active ? "chip-active" : ""}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="p-none border-none flex-col gap-xs">
          <legend className="text-xs font-bold uppercase font-mono tracking-wider">
            Dietary restrictions (Strict override constraint)
          </legend>
          <div className="multi-grid" role="group" aria-label="Dietary restriction options">
            {DIETARY_OPTIONS.map((opt) => {
              const active = dietary.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleMultiSelectToggle(opt.value, dietary, setDietary)}
                  className={`chip ${active ? "chip-active" : ""}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="p-none border-none flex-col gap-xs">
          <legend className="text-xs font-bold uppercase font-mono tracking-wider">
            Accessibility Accommodations (High priority)
          </legend>
          <div className="multi-grid" role="group" aria-label="Accessibility options">
            {ACCESSIBILITY_OPTIONS.map((opt) => {
              const active = accessibility.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleMultiSelectToggle(opt.value, accessibility, setAccessibility)}
                  className={`chip ${active ? "chip-active" : ""}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="form-actions mt-md">
        <button
          type="submit"
          disabled={isLoading}
          className="button button-primary w-full"
          aria-label={isLoading ? "Generating your custom travel path" : "Map Travel Experience"}
        >
          {isLoading ? "Neural Processing Engine Mapping Itinerary..." : "Map My Neural Trip"}
        </button>
      </div>
    </form>
  );
}
