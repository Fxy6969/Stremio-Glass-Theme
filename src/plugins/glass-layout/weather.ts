/** The weather for a city the viewer names, from Open-Meteo. Nothing is asked before there is a name. */
export interface Weather {
    city: string;
    now: number;
    high: number;
    low: number;
    sky: string;
}

const KEY = "mg-city";
const KEEP_MS = 30 * 60_000;
const SKIES: Array<[number, string]> = [
    [0, "Clear"], [2, "Partly cloudy"], [3, "Cloudy"], [48, "Fog"], [57, "Drizzle"], [67, "Rain"], [77, "Snow"], [82, "Showers"], [86, "Snow showers"], [99, "Thunderstorm"],
];

export const cityNow = () => localStorage.getItem(KEY) ?? "";
export function setCity(name: string): void {
    if (name.trim()) localStorage.setItem(KEY, name.trim());
    else localStorage.removeItem(KEY);
}

let kept: { city: string; at: number; weather: Promise<Weather | null> } | null = null;

const ask = async (url: string, query: Record<string, string>) => {
    const answer = await fetch(`${url}?${new URLSearchParams(query)}`, { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
    return answer.json();
};

async function load(city: string): Promise<Weather | null> {
    const place = (await ask("https://geocoding-api.open-meteo.com/v1/search", { name: city, count: "1" })).results?.[0];
    if (!place) return null;
    const w = await ask("https://api.open-meteo.com/v1/forecast", {
        latitude: String(place.latitude), longitude: String(place.longitude), timezone: "auto", forecast_days: "1",
        current: "temperature_2m,weather_code", daily: "temperature_2m_max,temperature_2m_min",
        temperature_unit: place.country_code === "US" ? "fahrenheit" : "celsius",
    });
    return {
        city: place.name,
        now: Math.round(w.current.temperature_2m),
        high: Math.round(w.daily.temperature_2m_max[0]),
        low: Math.round(w.daily.temperature_2m_min[0]),
        sky: SKIES.find(([code]) => w.current.weather_code <= code)?.[1] ?? "",
    };
}

/** Null when no such city is known. */
export function weatherNow(): Promise<Weather | null> {
    const city = cityNow();
    if (!kept || kept.city !== city || Date.now() - kept.at > KEEP_MS) {
        const weather = load(city);
        kept = { city, at: Date.now(), weather };
        weather.catch(() => (kept = null));
    }
    return kept.weather;
}
