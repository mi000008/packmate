"""Prints the weather for a trip, from the free Open-Meteo service. No key is needed.

Usage: python3 agent/weather.py "Paris, France" 2027-03-05 2027-03-09

Trips that end in the next 15 days get the forecast. Later trips get the typical weather:
the average of the same dates in the last three years. The typical weather is also the backup
when the forecast is not available, for example when the free daily limit is used up.
"""
import json
import sys
from datetime import date, timedelta
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import urlopen

DAILY = "temperature_2m_max,temperature_2m_min,precipitation_sum"


def get(url, **params):
    with urlopen(f"{url}?{urlencode(params)}", timeout=20) as response:
        return json.load(response)


def find_place(destination):
    city, _, country = (part.strip() for part in destination.partition(","))
    places = get("https://geocoding-api.open-meteo.com/v1/search", name=city, count=10).get("results", [])
    if country:
        places = [p for p in places if country.lower() in (p.get("country", "").lower(), p.get("admin1", "").lower())]
    if not places:
        sys.exit(f"Place not found: {destination}. Ask the user for the city and country.")
    return places[0]


def daily(url, place, start, end):
    data = get(url, latitude=place["latitude"], longitude=place["longitude"], daily=DAILY,
               timezone="auto", start_date=start, end_date=end)["daily"]
    rows = zip(data["time"], *(data[name] for name in DAILY.split(",")))
    return [row for row in rows if None not in row]


def years_before(day, years):
    try:
        return day.replace(year=day.year - years)
    except ValueError:  # 29 February
        return day.replace(year=day.year - years, day=28)


def typical(place, start, end, today):
    days, back = [], 1
    while back <= 5 and len(days) < 3 * ((end - start).days + 1):
        first, last = years_before(start, back), years_before(end, back)
        if last < today - timedelta(days=7):  # The archive is a few days behind.
            days += daily("https://archive-api.open-meteo.com/v1/archive", place, first, last)
        back += 1
    return days


def main(destination, start, end):
    start, end, today = date.fromisoformat(start), date.fromisoformat(end), date.today()
    if start < today or end < start:
        sys.exit("The dates are in the past or in the wrong order. Ask the user.")
    place = find_place(destination)

    source, days = "forecast", []
    if end <= today + timedelta(days=15):
        try:
            days = daily("https://api.open-meteo.com/v1/forecast", place, start, end)
        except URLError as error:
            print(f"Forecast not available ({error}). Using the typical weather.", file=sys.stderr)
    if not days:
        source = "typical weather, from the same dates in the last three years"
        days = typical(place, start, end, today)
    if not days:
        sys.exit("No weather data. Use general knowledge of the climate and say so.")

    result = {
        "place": f"{place['name']}, {place.get('country', '')}",
        "source": source,
        "average_high_c": round(sum(d[1] for d in days) / len(days)),
        "average_low_c": round(sum(d[2] for d in days) / len(days)),
        "hottest_c": round(max(d[1] for d in days)),
        "coldest_c": round(min(d[2] for d in days)),
        "rainy_days_percent": round(100 * sum(d[3] >= 1 for d in days) / len(days)),
    }
    if source == "forecast":
        result["days"] = [dict(zip(("date", "high_c", "low_c", "rain_mm"), d)) for d in days]
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    try:
        main(*sys.argv[1:])
    except URLError as error:
        sys.exit(f"Weather service not available ({error}). Use general knowledge of the climate and say so.")
