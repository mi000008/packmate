// The weather for a trip, from the free Open-Meteo service. No key is needed.
// Near trips get the forecast. Later trips get the average of the same dates in the last three years.
const DAY = 24 * 60 * 60 * 1000;
const asText = (date) => date.toISOString().slice(0, 10);

async function get(url, parameters) {
  const response = await fetch(`${url}?${new URLSearchParams(parameters)}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`The weather service answered ${response.status}`);
  return response.json();
}

async function findPlace(city, country) {
  const { results = [] } = await get("https://geocoding-api.open-meteo.com/v1/search", { name: city, count: 10 });
  const wanted = (country ?? "").toLowerCase();
  return results.find((place) => (place.country ?? "").toLowerCase() === wanted) ?? (wanted ? null : results[0]);
}

async function daily(url, place, start, end) {
  const { daily: data } = await get(url, {
    latitude: place.latitude, longitude: place.longitude, timezone: "auto", start_date: start, end_date: end,
    daily: "temperature_2m_max,temperature_2m_min,precipitation_sum",
  });
  return data.time
    .map((_, i) => ({ high: data.temperature_2m_max[i], low: data.temperature_2m_min[i], rain: data.precipitation_sum[i] }))
    .filter(({ high, low, rain }) => high !== null && low !== null && rain !== null);
}

function yearsBefore(text, years) {
  const date = new Date(`${text}T00:00:00Z`);
  date.setUTCFullYear(date.getUTCFullYear() - years);
  return date;
}

export async function getWeather(city, country, start, end) {
  const place = await findPlace(city, country);
  if (!place) throw new Error(`Place not found: ${city}, ${country}`);

  let source = "Forecast";
  let days = [];
  if (new Date(end) - Date.now() < 15 * DAY) {
    days = await daily("https://api.open-meteo.com/v1/forecast", place, start, end).catch(() => []);
  }
  if (!days.length) {
    source = "Typical weather, from the same dates in the last three years";
    const years = [1, 2, 3, 4, 5].filter((back) => yearsBefore(end, back) < Date.now() - 7 * DAY).slice(0, 3);
    const past = await Promise.all(years.map((back) => daily(
      "https://archive-api.open-meteo.com/v1/archive", place, asText(yearsBefore(start, back)), asText(yearsBefore(end, back))
    )));
    days = past.flat();
  }
  if (!days.length) throw new Error("No weather data");

  const average = (key) => Math.round(days.reduce((sum, day) => sum + day[key], 0) / days.length);
  return {
    place: `${place.name}, ${place.country ?? ""}`,
    source,
    average_high_c: average("high"),
    average_low_c: average("low"),
    rainy_days_percent: Math.round((100 * days.filter(({ rain }) => rain >= 1).length) / days.length),
  };
}

export function describeWeather({ source, average_high_c, average_low_c, rainy_days_percent }) {
  return `${source}: ${average_high_c}°C in the day, ${average_low_c}°C at night, and rain on ${rainy_days_percent}% of the days.`;
}
