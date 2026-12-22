/**
 * Saves trips from the TripStylist site in this Google Sheet.
 * It can only add trips. It never reads them back to the site, changes or deletes them.
 *
 * The next line limits this script to this one spreadsheet.
 * @OnlyCurrentDoc
 */

const TABS = {
  wardrobe: ["item_id", "name", "category", "color", "warmth_1_5", "formality_1_5", "good_for_walking", "notes"],
  trips: ["trip_id", "destination", "start_date", "end_date", "occasions", "luggage", "already_packed", "style_notes", "status"],
  looks: ["trip_id", "day", "occasion", "item_ids", "reason"],
  packing_list: ["trip_id", "item_id", "packed"],
  extras: ["trip_id", "item", "reason", "added_by"],
  shopping_list: ["trip_id", "missing_item", "why", "suggestions"],
  decisions: ["trip_id", "timestamp", "actions_chosen", "actions_rejected", "reason"],
};

const LUGGAGE = ["Carry-on only", "Checked suitcase", "Both"];
const MAX_LENGTH = { destination: 100, occasions: 200, already_packed: 500, style_notes: 500 };
const MAX_TRIPS_PER_DAY = 50; // The address is public, so this stops someone from filling the Sheet.

// Runs when the site sends a trip.
function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000); // One trip at a time, so the duplicate check is reliable.
    return answer(saveTrip(JSON.parse(event.postData.contents)));
  } catch (error) {
    console.error(error);
    return answer({ ok: false, error: "The trip could not be saved." });
  } finally {
    lock.releaseLock();
  }
}

function saveTrip(trip) {
  const problem = findProblem(trip);
  if (problem) return { ok: false, error: problem };

  const sheet = createTabs().getSheetByName("trips");
  const savedIds = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues().flat();
  if (savedIds.includes(trip.trip_id)) return { ok: true }; // Sent twice: already saved.

  if (!countToday()) return { ok: false, error: "Too many trips were saved today. Try again tomorrow." };

  const row = TABS.trips.map((column) => (column === "status" ? "saved" : trip[column].trim()));
  // The apostrophe makes the Sheet store plain text, so a value can never run as a formula.
  sheet.appendRow(row.map((value) => "'" + value));
  return { ok: true };
}

function findProblem(trip) {
  if (!trip || typeof trip !== "object") return "The trip is empty.";
  const fields = TABS.trips.filter((column) => column !== "status");
  if (fields.some((field) => typeof trip[field] !== "string")) return "A trip detail is missing.";

  if (!/^[0-9a-f-]{36}$/.test(trip.trip_id)) return "The trip number is not valid.";
  if (!trip.destination.trim() || !trip.occasions.trim()) return "A trip detail is missing.";
  for (const field in MAX_LENGTH) {
    if (trip[field].length > MAX_LENGTH[field]) return "A trip detail is too long.";
  }
  if (!isDate(trip.start_date) || !isDate(trip.end_date)) return "The dates are not valid.";
  if (trip.end_date < trip.start_date) return "The trip ends before it starts.";
  if (!LUGGAGE.includes(trip.luggage)) return "The luggage is not valid.";
  return null;
}

function isDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = new Date(text + "T00:00:00Z");
  return !isNaN(date) && date.toISOString().slice(0, 10) === text;
}

// Returns false when today's limit has been reached.
function countToday() {
  const store = PropertiesService.getScriptProperties();
  const today = new Date().toISOString().slice(0, 10);
  const [day, count] = (store.getProperty("saved") || "").split(" ");
  const next = day === today ? Number(count) + 1 : 1;
  if (next > MAX_TRIPS_PER_DAY) return false;
  store.setProperty("saved", today + " " + next);
  return true;
}

// Creates the tabs that do not exist yet. Never touches existing ones.
function createTabs() {
  const file = SpreadsheetApp.getActiveSpreadsheet();
  for (const name in TABS) {
    if (file.getSheetByName(name)) continue;
    file.insertSheet(name).appendRow(TABS[name]);
  }
  return file;
}

function answer(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
