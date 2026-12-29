// The suitcases that the agent prepared on this device. They stay in this browser only.
const KEY = "tripstylist-suitcases";
const MOST = 10;
let suitcases = read();

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return []; // Private windows may block storage. Then the list lasts until the page closes.
  }
}

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(suitcases));
  } catch (error) {
    console.error(error);
  }
  window.dispatchEvent(new Event("suitcases-changed"));
}

export const allSuitcases = () => suitcases;
export const findSuitcase = (id) => suitcases.find(({ trip_id }) => trip_id === id);

export function keepSuitcase(suitcase) {
  suitcases = [suitcase, ...suitcases.filter(({ trip_id }) => trip_id !== suitcase.trip_id)].slice(0, MOST);
  write();
}

export function removeSuitcase(id) {
  suitcases = suitcases.filter(({ trip_id }) => trip_id !== id);
  write();
}
