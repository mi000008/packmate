// Shows the prepared suitcases: the ones from this device, and the examples in the "trips" folder.
import { fields, readable } from "./trip.js";
import { avatar } from "./avatar.js";
import { allSuitcases, findSuitcase, removeSuitcase } from "./suitcases.js";
import { MOST_DAYS, countDays } from "./packing-rules.js";

const ready = document.querySelector("#ready");
const result = document.querySelector("#result");
const date = (value) => readable(fields.find(({ key }) => key === "start_date"), value);

function make(tag, text = "", props = {}) {
  return Object.assign(document.createElement(tag), { textContent: text, ...props });
}

async function load(name) {
  const response = await fetch(`trips/${name}.json`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`Could not load ${name}`);
  return response.json();
}

function list(texts) {
  const box = make("ul");
  box.append(...texts.map((text) => make("li", text)));
  return box;
}

function showTrip(trip) {
  const { chosen, rejected, reason, unmet = [] } = trip.decision;
  result.replaceChildren(
    make("a", "See my trips", { href: "#" }),
    make("h2", trip.destination, { tabIndex: -1 }),
    make("p", `${date(trip.start_date)} to ${date(trip.end_date)}. ${trip.luggage}.`, { className: "note" }),
    make("p", trip.weather, { className: "note" }),
    make("h3", "Your looks"),
    ...trip.looks.map((look) => {
      const box = make("section", "", { className: "look" });
      const picture = avatar(look.items);
      const text = make("div");
      text.append(
        make("h4", `Day ${look.day}: ${look.occasion}`),
        make("p", look.items.map(({ name }) => name).join(", ")),
        make("p", look.reason, { className: "note" })
      );
      if (picture) box.append(picture);
      box.append(text);
      return box;
    }),
    make("h3", "In your suitcase"),
    list(trip.packing_list.map(({ name }) => name)),
    make("h3", "Small extras"),
    list(trip.extras.map(({ item, reason: why }) => `${item}. ${why}`)),
    make("h3", "Shopping list"),
    trip.shopping_list.length
      ? list(trip.shopping_list.map(({ missing_item, why }) => `${missing_item}. ${why}`))
      : make("p", "Nothing to buy. Your wardrobe covers this trip."),
    make("h3", "Why the agent chose this"),
    make("p", reason),
    make("h4", "It did"),
    list(chosen),
    make("h4", "It decided against"),
    list(rejected)
  );
  if (countDays(trip) > MOST_DAYS) {
    result.querySelector("h3").after(make("p", `Looks for the first ${MOST_DAYS} days. After that, wash and wear them again.`, { className: "note" }));
  }
  if (unmet.length) result.append(make("h4", "Rules it could not meet"), list(unmet));
  if (findSuitcase(trip.trip_id)) {
    const remove = make("button", "Remove this suitcase from my list", { type: "button", className: "remove" });
    remove.onclick = () => {
      if (!confirm("Remove this suitcase from this device?")) return;
      removeSuitcase(trip.trip_id);
      location.hash = "";
    };
    result.append(remove);
  }
}

// The address decides what is on the screen, so the back button works too.
async function open() {
  const id = location.hash.match(/^#trip=([0-9a-f-]{36})$/)?.[1];
  document.body.classList.toggle("showing-result", Boolean(id));
  result.hidden = !id;
  if (!id) return;
  document.body.classList.remove("chatting"); // So the way back leads to the list of trips.
  try {
    showTrip(findSuitcase(id) ?? await load(id));
    result.querySelector("h2").focus({ preventScroll: true });
  } catch {
    result.replaceChildren(make("a", "See my trips", { href: "#" }), make("p", "This suitcase is not ready yet."));
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", open);
open();

let examples = [];

function showList() {
  const trips = [...allSuitcases(), ...examples];
  ready.querySelectorAll("a").forEach((link) => link.remove());
  for (const trip of trips) {
    const link = make("a", `${trip.destination}: ${trip.occasions}`, { href: `#trip=${trip.trip_id}` });
    link.append(make("span", date(trip.start_date)));
    ready.append(link);
  }
  ready.hidden = !trips.length;
}

window.addEventListener("suitcases-changed", showList);
showList();
load("index").then((trips) => {
  examples = trips;
  showList();
}).catch(console.error); // Without the examples, the chat still works.
