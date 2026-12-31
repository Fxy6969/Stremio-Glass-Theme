/** What the command bar can do besides finding titles. */
import { continueWatching, detailsOf } from "../../core/titles";
import { GLYPHS } from "../../core/ui";
import { confetti, isSnowing, snow } from "./effects";
import { editHome } from "./home-layout";
import { introduce } from "./introduction";
import { PREFERENCES, preference, turnPreference, type Key } from "./preferences";
import { TABS } from "./route";
import { isTv, setTv } from "./tv";

export interface Command {
    section: string;
    title: string;
    subtitle?: string;
    glyph?: string;
    poster?: string;
    /** Other words that find it. */
    words?: string;
    /** On or off, or the choice now; drawn at the end of the row. */
    state?: boolean | string;
    /** What Enter does, for the foot of the bar. */
    verb: string;
    /** The bar stays open, to turn more than one thing. */
    stays?: boolean;
    run(): void;
}

const go = (hash: string) => () => {
    location.hash = hash;
};

const PAGES: Array<[string, string, string, string?]> = [
    ...TABS.map((t) => [t.label, t.hash, GLYPHS[t.id]] as [string, string, string]),
    ["Library", "#/library", GLYPHS.library, "saved my list"],
    ["Discover", "#/discover", GLYPHS.discover, "browse catalogs"],
    ["Calendar", "#/calendar", GLYPHS.calendar, "upcoming episodes"],
    ["Add-ons", "#/addons", GLYPHS.addons, "addons extensions"],
    ["Settings", "#/settings", GLYPHS.settings, "preferences options"],
];
/** The settings pages Stremio and Stremio Enhanced list down the side. */
const SETTINGS: Array<[string, string]> = [
    ["Player settings", "#/settings/player"],
    ["Streaming settings", "#/settings/streaming"],
    ["Shortcuts", "#/settings/shortcuts"],
];
const ENHANCED: Array<[string, string]> = [
    ["Themes", "themes"],
    ["Plugins", "plugins"],
    ["Marketplace", "marketplace"],
];
const GLYPH_OF: Record<Key, string> = {
    appearance: GLYPHS.moon,
    barPosition: GLYPHS.bar,
    rotateFeatured: GLYPHS.next,
    ambient: GLYPHS.sun,
    quickLook: GLYPHS.info,
    titleView: GLYPHS.picture,
    trailers: GLYPHS.movies,
    skipIntro: GLYPHS.skip,
    pauseScreen: GLYPHS.pause,
    playerWidgets: GLYPHS.widgets,
    hoverDetails: GLYPHS.info,
    people: GLYPHS.account,
    widgetsPlaying: GLYPHS.widgets,
    widgetClock: GLYPHS.calendar,
    widgetEnds: GLYPHS.pause,
    widgetNext: GLYPHS.episodes,
    widgetSleep: GLYPHS.moon,
    widgetWeather: GLYPHS.sun,
};
const WORDS: Partial<Record<Key, string>> = {
    appearance: "light dark theme appearance",
    barPosition: "top bottom side dock navigation tabs",
    titleView: "full screen sheet details",
    trailers: "video autoplay preview",
    skipIntro: "auto skip intro recap credits",
    ambient: "glow colours",
    playerWidgets: "video player widgets clock sleep timer weather",
    people: "actors cast ratings imdb rotten tomatoes metacritic",
    hoverDetails: "card hover preview",
};

let recent: Command[] = [];
/** Half watched titles, for when nothing is typed yet. */
export async function refreshRecent(): Promise<void> {
    recent = (await continueWatching().catch(() => [])).slice(0, 3).map((t) => ({
        section: "Continue watching",
        title: t.name,
        subtitle: t.left,
        poster: t.poster ?? "",
        verb: "Resume",
        run: go(t.deepLinks?.player || t.deepLinks?.metaDetailsStreams || detailsOf(t)),
    }));
}
export const recentCommands = () => recent;

export function commands(): Command[] {
    return [
        {
            section: "Do", title: isTv() ? "Leave TV Mode" : "TV Mode", glyph: GLYPHS.tv, words: "television full screen couch remote big", verb: isTv() ? "Leave" : "Start",
            run: () => setTv(!isTv()),
        },
        ...(isTv() ? [] : [{ section: "Do", title: "Edit Home", glyph: GLYPHS.edit, words: "layout rows order customize rearrange hide rename", verb: "Edit", run: editHome }]),
        ...PREFERENCES.map((p) => {
            const now = preference(p.key);
            return {
                section: "Settings",
                title: p.label,
                glyph: GLYPH_OF[p.key],
                words: WORDS[p.key],
                state: p.options ? (p.options.find((o) => o.value === now)?.label ?? "") : (now as boolean),
                verb: p.options ? "Change" : now ? "Turn off" : "Turn on",
                stays: true,
                run: () => turnPreference(p),
            };
        }),
        ...PAGES.map(([title, hash, glyph, words]) => ({ section: "Go to", title, glyph, words, verb: "Open", run: go(hash) })),
        ...SETTINGS.map(([title, hash]) => ({ section: "Go to", title, glyph: GLYPHS.settings, words: "settings", verb: "Open", run: go(hash) })),
        // Only where the app has put them.
        ...("__STREMIO_SHELL__" in window ? ENHANCED : []).map(([title, page]) => ({
            section: "Go to", title, glyph: GLYPHS.addons, words: "settings enhanced", verb: "Open", run: go(`#/settings/enhanced/${page}`),
        })),
        { section: "Fun", title: "Confetti", glyph: GLYPHS.party, words: "party celebrate", verb: "Throw", run: confetti },
        { section: "Fun", title: isSnowing() ? "Stop the snow" : "Let it snow", glyph: GLYPHS.snow, words: "winter christmas snow", verb: isSnowing() ? "Stop" : "Start", run: snow },
        { section: "Help", title: "Show the introduction", glyph: GLYPHS.keyboard, words: "tutorial onboarding shortcut help", verb: "Show", run: () => introduce() },
    ];
}

/** How well a command fits what is typed: 3 starts with it, 2 a word does, 1 it is in there, 0 not at all. */
export function fit(command: Command, query: string): number {
    const q = query.trim().toLowerCase();
    const title = command.title.toLowerCase();
    if (!q || title.startsWith(q)) return 3;
    if (` ${title}`.includes(` ${q}`)) return 2;
    return title.includes(q) || (q.length > 1 && ` ${command.words ?? ""}`.includes(` ${q}`)) ? 1 : 0;
}

