/**
 * Every choice Glass Layout offers, in one list. The plugin's own settings
 * page, the Settings window and the command bar are all drawn from it.
 */
import type { Appearance } from "./appearance";

export interface Values {
    appearance: Appearance;
    barPosition: "top" | "bottom" | "side";
    rotateFeatured: boolean;
    ambient: boolean;
    quickLook: boolean;
    titleView: "sheet" | "full";
    trailers: boolean;
    hoverDetails: boolean;
    people: boolean;
    skipIntro: "button" | "auto" | "off";
    pauseScreen: boolean;
    playerWidgets: boolean;
    widgetsPlaying: boolean;
    widgetClock: boolean;
    widgetEnds: boolean;
    widgetNext: boolean;
    widgetSleep: boolean;
    widgetWeather: boolean;
}
export type Key = keyof Values;

type Group = "Appearance" | "Titles" | "Player" | "Player widgets";

export interface Preference<K extends Key = Key> {
    key: K;
    group: Group;
    label: string;
    description: string;
    initial: Values[K];
    /** The choices, when it is more than on or off. */
    options?: Array<{ value: Values[K] & string; label: string }>;
}

const define = <K extends Key>(preference: Preference<K>) => preference as unknown as Preference;

export const PREFERENCES: Preference[] = [
    define<"appearance">({
        key: "appearance",
        group: "Appearance",
        label: "Mode",
        description: "Light, dark, or whatever the system uses.",
        initial: "dark",
        options: [
            { value: "dark", label: "Dark" },
            { value: "light", label: "Light" },
            { value: "auto", label: "Match the system" },
        ],
    }),
    define<"barPosition">({
        key: "barPosition",
        group: "Appearance",
        label: "Bar position",
        description: "Names along the top, or icons at the bottom or down the side.",
        initial: "top",
        options: [
            { value: "top", label: "Top" },
            { value: "bottom", label: "Bottom" },
            { value: "side", label: "Side" },
        ],
    }),
    define<"ambient">({ key: "ambient", group: "Appearance", label: "Ambient light", description: "The featured title's colours light the page around it.", initial: true }),
    define<"rotateFeatured">({ key: "rotateFeatured", group: "Appearance", label: "Rotate featured titles", description: "The featured card moves on to the next title by itself.", initial: true }),
    define<"titleView">({
        key: "titleView",
        group: "Titles",
        label: "Open titles as",
        description: "A sheet over the page, or a page that fills the window.",
        initial: "sheet",
        options: [
            { value: "sheet", label: "Sheet" },
            { value: "full", label: "Full screen" },
        ],
    }),
    define<"trailers">({ key: "trailers", group: "Titles", label: "Play trailers", description: "When a title opens, its trailer plays without sound in place of the artwork. Trailerio finds it.", initial: true }),
    define<"hoverDetails">({ key: "hoverDetails", group: "Titles", label: "Details on hover", description: "Rest the pointer on a card to see what the title is about.", initial: true }),
    define<"people">({ key: "people", group: "Titles", label: "Cast and ratings", description: "Photos and lives of the cast, and more ratings. They come from Wikidata, Wikipedia and TVmaze, which are sent the title's IMDb number or the person's name.", initial: true }),
    define<"quickLook">({ key: "quickLook", group: "Titles", label: "Quick Look", description: "Hold a card, or press Space on it, to preview the title.", initial: true }),
    define<"skipIntro">({
        key: "skipIntro",
        group: "Player",
        label: "Intros and recaps",
        description: "Marks them on the player's bar, and skips them. The times come from introdb.app.",
        initial: "button",
        options: [
            { value: "button", label: "Show a skip button" },
            { value: "auto", label: "Skip automatically" },
            { value: "off", label: "Off" },
        ],
    }),
    define<"pauseScreen">({ key: "pauseScreen", group: "Player", label: "Pause screen", description: "Pausing brings up the title's artwork and what is left of it.", initial: true }),
    define<"playerWidgets">({ key: "playerWidgets", group: "Player widgets", label: "Widgets in the player", description: "Small glass tiles over the film. Off, the player shows only its controls.", initial: false }),
    define<"widgetsPlaying">({ key: "widgetsPlaying", group: "Player widgets", label: "Widgets while playing", description: "They come up with the controls. Off, they wait until you pause.", initial: true }),
    define<"widgetClock">({ key: "widgetClock", group: "Player widgets", label: "Clock widget", description: "The day and the time.", initial: true }),
    define<"widgetEnds">({ key: "widgetEnds", group: "Player widgets", label: "Time left widget", description: "When what you are watching ends.", initial: true }),
    define<"widgetNext">({ key: "widgetNext", group: "Player widgets", label: "Up next widget", description: "The next episode, or a film's rating.", initial: true }),
    define<"widgetSleep">({ key: "widgetSleep", group: "Player widgets", label: "Sleep timer widget", description: "Pauses after a while, or at the end.", initial: true }),
    define<"widgetWeather">({ key: "widgetWeather", group: "Player widgets", label: "Weather widget", description: "For the city you type in it. The city's name goes to open-meteo.com.", initial: false }),
];

const values = Object.fromEntries(PREFERENCES.map((p) => [p.key, p.initial])) as unknown as Values;
const listeners = new Set<(key: Key) => void>();

export const preference = <K extends Key>(key: K): Values[K] => values[key];
export const onPreference = (changed: (key: Key) => void) => void listeners.add(changed);

function accept(key: Key, value: unknown): void {
    const p = PREFERENCES.find((one) => one.key === key);
    const known = p?.options ? p.options.some((o) => o.value === value) : typeof value === "boolean";
    if (!known || values[key] === value) return;
    (values as Record<Key, unknown>)[key] = value;
    listeners.forEach((changed) => changed(key));
}

export function setPreference<K extends Key>(key: K, value: Values[K]): void {
    accept(key, value);
    void StremioEnhancedAPI.saveSetting(key, value);
}

/** On to the other state, or the next choice. */
export function turnPreference(p: Preference): void {
    const at = p.options?.findIndex((o) => o.value === values[p.key]) ?? -1;
    setPreference(p.key, (p.options ? p.options[(at + 1) % p.options.length].value : !values[p.key]) as never);
}

export async function loadPreferences(): Promise<void> {
    await StremioEnhancedAPI.registerSettings(
        PREFERENCES.map((p) => ({
            key: p.key,
            type: p.options ? ("select" as const) : ("toggle" as const),
            label: p.label,
            description: p.description,
            defaultValue: p.initial,
            options: p.options,
        })),
    );
    const saved = await Promise.all(PREFERENCES.map((p) => StremioEnhancedAPI.getSetting(p.key)));
    PREFERENCES.forEach((p, i) => accept(p.key, saved[i]));
    // The app passes on only what changed, so what is missing stays as it is.
    StremioEnhancedAPI.onSettingsSaved((changed) => {
        for (const [key, value] of Object.entries(changed ?? {})) accept(key as Key, value);
    });
}
