// Checks a suitcase with plain code, because an AI can make mistakes.
// The rules come from the packing-stylist skill. Here are only the ones that a program can count.
const ACCENTS = ["green", "burgundy", "terracotta", "pink"];
const CLOTHES = ["top", "bottom", "dress", "outerwear"];
export const MOST_DAYS = 14;

// Reads the wardrobe file. The notes are the last column.
export function readWardrobe(csv) {
  const [head, ...rows] = csv.trim().split(/\r?\n/).map((line) => line.split(","));
  return rows.map((row) => Object.fromEntries(head.map((name, i) => [name, row[i] ?? ""])));
}

export function countDays({ start_date, end_date }) {
  return Math.round((new Date(end_date) - new Date(start_date)) / 86400000) + 1;
}

// Returns two lists of sentences: broken (the suitcase cannot be used) and unmet (a style rule was missed).
export function checkLooks(looks, trip, wardrobe, weather) {
  const broken = [];
  const unmet = [];
  const packed = new Map();
  const seen = new Map();
  const days = Math.min(countDays(trip), MOST_DAYS);

  for (let day = 1; day <= days; day += 1) {
    if (!looks.some((look) => look.day === day)) broken.push(`Day ${day} has no look.`);
  }

  for (const { day, occasion = "", item_ids: ids = [] } of looks) {
    const name = `Day ${day} (${occasion})`;
    if (!(day >= 1 && day <= days)) broken.push(`${name} is not a day of this trip.`);
    const unknown = ids.filter((id) => !wardrobe.some((item) => item.item_id === id));
    if (unknown.length) broken.push(`${name} uses items that are not in the wardrobe: ${unknown.join(", ")}.`);

    const items = wardrobe.filter(({ item_id }) => ids.includes(item_id));
    items.forEach((item) => packed.set(item.item_id, item));
    const has = (category) => items.some((item) => item.category === category);
    const swims = has("swimwear");
    if (!has("dress") && !(has("top") && has("bottom")) && !swims) broken.push(`${name} needs a dress, or a top and a bottom.`);
    if (!has("shoes")) broken.push(`${name} has no shoes.`);

    const clothes = items.filter(({ category }) => [...CLOTHES, "swimwear"].includes(category)).map(({ item_id }) => item_id).sort().join("+");
    if (seen.has(clothes)) unmet.push(`${name} has the same clothes as day ${seen.get(clothes)}.`);
    seen.set(clothes, day);

    const accents = new Set(items.map(({ color }) => color).filter((color) => ACCENTS.includes(color)));
    if (accents.size > 1) unmet.push(`${name} has more than one accent color: ${[...accents].join(", ")}.`);
    if (/sightseeing|nature|walk/i.test(occasion) && items.some((item) => item.category === "shoes" && item.good_for_walking !== "yes")) {
      unmet.push(`${name} has shoes that are not good for walking.`);
    }

    const warmest = Math.max(0, ...items.filter(({ category }) => category === "outerwear").map((item) => Number(item.warmth_1_5)));
    if (weather?.average_high_c < 18 && warmest < 4 && !swims) unmet.push(`${name} needs a warm coat for ${weather.average_high_c}°C.`);
    if (weather?.average_high_c >= 26 && items.some((item) => CLOTHES.includes(item.category) && Number(item.warmth_1_5) >= 3)) {
      unmet.push(`${name} is too warm for ${weather.average_high_c}°C.`);
    }
  }

  const pieces = [...packed.values()];
  const clothes = pieces.filter(({ category }) => CLOTHES.includes(category)).length;
  const shoes = pieces.filter(({ category }) => category === "shoes").length;
  const long = countDays(trip) > 7;
  const most = trip.luggage === "Carry-on only" ? (long ? 10 : 8) : (long ? 14 : 12);
  if (clothes > most) unmet.push(`The suitcase has ${clothes} clothes. The limit for this trip is ${most}.`);
  if (shoes > 3) unmet.push(`The suitcase has ${shoes} pairs of shoes. The limit is 3.`);
  return { broken, unmet, pieces };
}
