// The trip details, the checks before saving, and the saving itself.
import { saveUrl } from "./config.js";

export const luggageOptions = ["Carry-on only", "Checked suitcase", "Both"];

export const fields = [
  { key: "destination", label: "Destination", max: 100, required: true },
  { key: "start_date", label: "Leaving", type: "date", required: true },
  { key: "end_date", label: "Coming back", type: "date", required: true },
  { key: "occasions", label: "Occasions", max: 200, required: true },
  { key: "luggage", label: "Luggage", options: luggageOptions, required: true },
  { key: "already_packed", label: "Already packed", max: 500 },
  { key: "style_notes", label: "Style notes", max: 500 },
];

function localToday() {
  const now = new Date();
  const pad = (number) => String(number).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function isDate(text) {
  const date = new Date(`${text}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !isNaN(date) && date.toISOString().startsWith(text);
}

// Returns a sentence that explains what is wrong with one detail, or null.
export function findProblem(key, trip) {
  const field = fields.find((item) => item.key === key);
  const value = (trip[key] ?? "").trim();
  if (!value) return field.required ? `${field.label} is missing.` : null;
  if (field.max && value.length > field.max) return `Please keep this under ${field.max} characters.`;
  if (field.options && !field.options.includes(value)) return `Please choose: ${field.options.join(", ")}.`;
  if (field.type === "date" && !isDate(value)) return "Please choose a date from the calendar.";
  if (key === "start_date" && value < localToday()) return "That day has already passed.";
  if (key === "end_date" && value < trip.start_date) return "That is before you leave.";
  return null;
}

export function isComplete(trip) {
  return Boolean(trip) && fields.every(({ key }) => !findProblem(key, trip));
}

export function readable(field, value) {
  if (!value) return "None";
  if (field.type !== "date") return value;
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
}

export async function saveTrip(trip) {
  if (!saveUrl) throw new Error("Saving is not connected yet.");
  // Sent as plain text, because Google Apps Script does not accept the JSON type from other sites.
  let result;
  try {
    const response = await fetch(saveUrl, { method: "POST", body: JSON.stringify(trip) });
    result = await response.json();
  } catch {
    throw new Error("The trip was not saved. Check your connection and try again.");
  }
  if (!result.ok) throw new Error(result.error);
}
