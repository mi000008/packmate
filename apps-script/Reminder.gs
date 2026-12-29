/**
 * The daily automation: the day before a trip, it puts the packing checklist in the calendar.
 * Google runs it every morning. It always follows the same steps and makes no decisions.
 * It belongs to the test account, so it cannot reach any other account.
 * It never sends email and never changes or deletes trips.
 *
 * It can be its own Apps Script project, or a second file in the project of the Sheet.
 * Run startDailyReminder once to switch it on.
 */

// The id in the address of the Sheet. Leave it empty when this file is in the project of the Sheet.
// The id is not a password, but it is not published here.
const SHEET_ID = "";

const TIME_ZONE = "Asia/Jerusalem";
const LOG_TAB = "automation_log";

// Run this once by hand. Running it again does not create a second daily run.
function startDailyReminder() {
  stopDailyReminder();
  ScriptApp.newTrigger("dailyReminder").timeBased().everyDays(1).atHour(8).inTimezone(TIME_ZONE).create();
  dailyReminder(); // The first run, to check that everything works.
}

function stopDailyReminder() {
  ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === "dailyReminder")
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger));
}

// Google runs this every day between 8:00 and 9:00.
function dailyReminder(event) {
  const startedBy = event && event.triggerUid ? "schedule" : "by hand";
  const tomorrow = nextDay(dayOf(new Date()));
  const trips = readTab("trips").filter((trip) => trip.status === "ready" && trip.start_date === tomorrow);
  const results = trips.map((trip) => remind(trip, "Pack for "));
  log(startedBy, results.join("; ") || "No trip starts tomorrow (" + tomorrow + ")");
}

// For a demo: shows the checklist of the next trip without waiting for the day before it.
function demoReminder() {
  const today = dayOf(new Date());
  const [next] = readTab("trips")
    .filter((trip) => trip.status === "ready" && trip.start_date > today)
    .sort((a, b) => (a.start_date < b.start_date ? -1 : 1));
  log("demo", next ? remind(next, "Demo: pack for ") : "No trip is ready");
}

// Creates one event today at 18:00. If it already exists, nothing happens.
function remind(trip, title) {
  const calendar = CalendarApp.getDefaultCalendar();
  const today = dayOf(new Date());
  const mark = title.trim() + " " + trip.trip_id;
  const exists = calendar
    .getEvents(at(today, "00:00"), at(nextDay(today), "00:00"))
    .some((event) => event.getDescription().includes(mark));
  if (exists) return trip.destination + ": the checklist already exists";

  calendar
    .createEvent(title + plain(trip.destination), at(today, "18:00"), at(today, "18:30"), {
      description: checklist(trip) + "\n\n" + mark,
    })
    .addPopupReminder(5);
  return trip.destination + ": checklist created";
}

function checklist(trip) {
  const ofTrip = (tab) => readTab(tab).filter((row) => row.trip_id === trip.trip_id);
  const names = {};
  readTab("wardrobe").forEach((item) => (names[item.item_id] = item.name));
  const section = (title, lines) =>
    lines.length ? [title + ":", ...lines.map((line) => "☐ " + plain(line))].join("\n") : "";
  return [
    plain(trip.destination) + ", " + trip.start_date + " to " + trip.end_date,
    section("In your suitcase", ofTrip("packing_list").map((row) => names[row.item_id] || row.item_id)),
    section("Small extras", ofTrip("extras").map((row) => row.item)),
    section("Still to buy", ofTrip("shopping_list").map((row) => row.missing_item)),
  ].filter(Boolean).join("\n\n");
}

function openSheet() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

// Returns the rows of a tab as objects, with the first row as the names.
function readTab(name) {
  const sheet = openSheet().getSheetByName(name);
  if (!sheet) return [];
  const [names, ...rows] = sheet.getDataRange().getDisplayValues();
  return rows.map((row) => Object.fromEntries(names.map((key, i) => [key, row[i].trim()])));
}

// One line for every run, also when there was nothing to do.
function log(startedBy, result) {
  const file = openSheet();
  let sheet = file.getSheetByName(LOG_TAB);
  if (!sheet) {
    sheet = file.insertSheet(LOG_TAB);
    sheet.appendRow(["date_and_time", "started_by", "result"]);
  }
  const now = Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd HH:mm");
  sheet.appendRow([now, startedBy, result].map((value) => "'" + value)); // Plain text, never a formula.
}

function dayOf(date) {
  return Utilities.formatDate(date, TIME_ZONE, "yyyy-MM-dd");
}

function nextDay(day) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function at(day, time) {
  return Utilities.parseDate(day + " " + time, TIME_ZONE, "yyyy-MM-dd HH:mm");
}

// The calendar can show HTML, and the site is public, so tags are taken out.
function plain(text) {
  return String(text).replace(/[<>]/g, "");
}
