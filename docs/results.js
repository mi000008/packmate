// Shows the suitcases that the agent has prepared. Each one is a file in the "trips" folder.
import { fields, readable } from "./trip.js";
import { avatar } from "./avatar.js";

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
  const { chosen, rejected, reason } = trip.decision;
  result.replaceChildren(
    make("a", "Back", { href: "#" }),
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
}

// The address decides what is on the screen, so the back button works too.
async function open() {
  const id = location.hash.match(/^#trip=([0-9a-f-]{36})$/)?.[1];
  document.body.classList.toggle("showing-result", Boolean(id));
  result.hidden = !id;
  if (!id) return;
  try {
    showTrip(await load(id));
    result.querySelector("h2").focus({ preventScroll: true });
  } catch {
    result.replaceChildren(make("a", "Back", { href: "#" }), make("p", "This suitcase is not ready yet."));
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", open);
open();

load("index").then((trips) => {
  for (const trip of trips) {
    const link = make("a", `${trip.destination}: ${trip.occasions}`, { href: `#trip=${trip.trip_id}` });
    link.append(make("span", date(trip.start_date)));
    ready.append(link);
  }
  ready.hidden = !trips.length;
}).catch(console.error); // Without the list, the chat still works.
