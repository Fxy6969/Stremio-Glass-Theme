/**
 * Movies and series as Stremio itself has them: its core's state, its saved
 * library, the card on screen, and Cinemeta, the catalog addon it ships with.
 */
import { byClass, type Cleanup } from "./dom";

export interface Links {
    player?: string | null;
    metaDetailsVideos?: string | null;
    metaDetailsStreams?: string | null;
    externalPlayer?: { web?: string | null; openPlayer?: unknown } | null;
}

export interface Title {
    id: string;
    type: string;
    name: string;
    poster?: string | null;
    background?: string | null;
    logo?: string | null;
    description?: string | null;
    releaseInfo?: string | null;
    runtime?: string | null;
    links?: Array<{ name: string; category: string; url?: string }>;
    inLibrary?: boolean;
    watched?: boolean;
    deepLinks?: Links;
    /** For something half watched: 0 to 100, and "S1 E2 · 46 min left". */
    progress?: number;
    left?: string;
}

export interface Video {
    id: string;
    title: string;
    overview?: string | null;
    thumbnail?: string | null;
    released?: string | null;
    season?: number | null;
    episode?: number | null;
    upcoming?: boolean;
    watched?: boolean;
    progress?: number | null;
    deepLinks?: Links;
}

export interface Stream {
    ytId?: string | null;
    name?: string | null;
    title?: string | null;
    description?: string | null;
    deepLinks?: Links;
}

interface Loadable<T> {
    type: "Loading" | "Ready" | "Err";
    content?: T;
}

export interface Details {
    selected: { metaPath?: { type: string; id: string }; streamPath?: { id: string } | null } | null;
    metaItem: { content?: Loadable<Title & { videos?: Video[]; trailerStreams?: Stream[] }> } | null;
    libraryItem: { removed?: boolean; temp?: boolean; state?: SavedState } | null;
    streams: Array<{ addon: { manifest: { name: string } }; content?: Loadable<Stream[]> }>;
}

export interface Row {
    key: string;
    name: string;
    href?: string | null;
    titles: Title[];
}

interface SavedState {
    lastWatched?: string | null;
    timeOffset?: number;
    duration?: number;
    video_id?: string | null;
}

interface Core {
    getState(model: string): Promise<unknown>;
    dispatch(action: unknown, model?: string): Promise<unknown>;
}

interface CoreEvent {
    name: string;
    args?: unknown;
}

const host = window as unknown as { core?: Core; onCoreEvent?: (event: CoreEvent) => unknown };
const core = () => host.core;

export const dispatch = (action: string, args: unknown, model?: string) => core()?.dispatch({ action, args }, model);

const listeners = new Set<(models: string[]) => void>();
let wrapped: unknown = null;

/** Stremio hands every core event to one global function; listen in on the way past. */
function tap(): void {
    const original = host.onCoreEvent;
    if (!original || original === wrapped) return;
    const next = (event: CoreEvent) => {
        if (event?.name === "NewState" && Array.isArray(event.args)) listeners.forEach((f) => f(event.args as string[]));
        return original(event);
    };
    wrapped = next;
    host.onCoreEvent = next;
}

/** Call `changed` when one of these models does, until the returned function is called. */
export function onState(models: string[], changed: () => void): Cleanup {
    const listener = (names: string[]) => {
        if (names.some((n) => models.includes(n))) changed();
    };
    listeners.add(listener);
    tap();
    const timer = window.setInterval(tap, 1000);
    return () => {
        clearInterval(timer);
        listeners.delete(listener);
    };
}

/** Run `ready` once Stremio's core has started. */
export function whenReady(ready: () => void): Cleanup {
    if (core()) {
        ready();
        return () => {};
    }
    const timer = window.setInterval(() => {
        if (!core()) return;
        clearInterval(timer);
        ready();
    }, 100);
    return () => clearInterval(timer);
}

const METAHUB = "https://images.metahub.space";
const isImdb = (id: string) => /^tt\d+$/.test(id);

export const TITLE = `:is(.mg-card, .mg-poster, .mg-hover, ${byClass("meta-item-container")})`;

const bound = new WeakMap<Element, Title>();
/** Remember which title one of our own cards shows. */
export const bindTitle = (card: Element, t: Title) => void bound.set(card, t);

/** Artwork wide enough to fill the window. */
export const artOf = (t: Title) => t.background || (isImdb(t.id) ? `${METAHUB}/background/medium/${t.id}/img` : t.poster) || null;
export const logoOf = (t: Title) => t.logo || (isImdb(t.id) ? `${METAHUB}/logo/medium/${t.id}/img` : null);

export const linksOf = (t: Title, category: string) => (t.links ?? []).filter((l) => l.category === category).map((l) => l.name);

/** "2024 · 166 min · Drama · 8.5 / 10" */
export function factsOf(t: Title): string {
    const rating = linksOf(t, "imdb")[0];
    return [t.releaseInfo, t.runtime, ...linksOf(t, "Genres").slice(0, 3), rating && `${rating} / 10`].filter(Boolean).join(" · ");
}

export const detailsOf = (t: Title) => t.deepLinks?.metaDetailsVideos || `#/detail/${t.type}/${encodeURIComponent(t.id)}`;
export const playOf = (t: Title) => t.deepLinks?.player || t.deepLinks?.metaDetailsStreams || detailsOf(t);

interface Catalog {
    id: string;
    type: string;
    name: string;
    addon?: { manifest?: { name?: string } };
    content?: Loadable<Title[]> | null;
    deepLinks?: { discover?: string | null };
}

const CINEMETA = "https://v3-cinemeta.strem.io";
const DISCOVER = `#/discover/${encodeURIComponent(`${CINEMETA}/manifest.json`)}`;
const KINDS: Record<string, string> = { movie: "movies", series: "shows", channel: "channels" };
const CATALOG_NAMES: Record<string, string> = { top: "Trending", imdbRating: "Featured", year: "New" };

const label = (c: Catalog) => (c.addon?.manifest?.name === "Cinemeta" && CATALOG_NAMES[c.id]) || c.name;

/** Every catalog Stremio puts on its own Home, in its order. */
export async function boardRows(): Promise<{ rows: Array<Row & { type: string }>; loading: boolean }> {
    const board = (await core()?.getState("board")) as { catalogs?: Catalog[] } | undefined;
    const catalogs = board?.catalogs ?? [];
    const rows = catalogs.flatMap((c) =>
        c.content?.type === "Ready" && c.content.content?.length
            ? [
                  {
                      key: `${c.addon?.manifest?.name}/${c.type}/${c.id}`,
                      type: c.type,
                      name: `${label(c)}${KINDS[c.type] && !c.name.toLowerCase().includes(c.type) ? ` ${KINDS[c.type]}` : ""}`,
                      href: c.deepLinks?.discover,
                      titles: c.content.content,
                  },
              ]
            : [],
    );
    return { rows, loading: catalogs.length === 0 || catalogs.some((c) => !c.content || c.content.type === "Loading") };
}

/** Stremio loads its Home rows as they scroll into view; ours are not its rows, so ask for them. */
export const loadBoard = () => dispatch("CatalogsWithExtra", { action: "LoadRange", args: { start: 0, end: 40 } }, "board");

interface CinemetaTitle extends Title {
    genres?: string[];
    imdbRating?: string;
}

/** Titles by name, best match first. */
export async function findTitles(type: "movie" | "series", query: string, signal: AbortSignal): Promise<CinemetaTitle[]> {
    const response = await fetch(`${CINEMETA}/catalog/${type}/top/search=${encodeURIComponent(query)}.json`, { signal });
    if (!response.ok) return [];
    const body: { metas?: CinemetaTitle[] } = await response.json();
    return body.metas ?? [];
}

/** One Cinemeta catalog, such as ("movie", "top", "Action"). */
export async function cinemeta(type: "movie" | "series", id: "top" | "year" | "imdbRating", name: string, genre?: string): Promise<Row> {
    const extra = genre ? `/genre=${encodeURIComponent(genre)}` : "";
    const response = await fetch(`${CINEMETA}/catalog/${type}/${id}${extra}.json`);
    if (!response.ok) throw new Error(`Cinemeta answered ${response.status}`);
    const body: { metas?: CinemetaTitle[] } = await response.json();
    return {
        key: `${type}/${id}/${genre ?? ""}`,
        name,
        href: `${DISCOVER}/${type}/${id}?${genre ? `genre=${encodeURIComponent(genre)}` : ""}`,
        titles: (body.metas ?? []).map((t) => ({
            ...t,
            links: [
                ...(t.genres ?? []).map((g) => ({ name: g, category: "Genres" })),
                ...(t.imdbRating ? [{ name: t.imdbRating, category: "imdb" }] : []),
            ],
        })),
    };
}

const whole = new Map<string, Promise<Title>>();
/** A saved title is only a name and a poster: Cinemeta, which Stremio ships with, has the rest. */
export function fullTitle(t: Title): Promise<Title> {
    if (t.description || !isImdb(t.id) || !/^(movie|series)$/.test(t.type)) return Promise.resolve(t);
    const key = `${t.type}/${t.id}`;
    let rest = whole.get(key);
    if (!rest) {
        rest = fetch(`${CINEMETA}/meta/${key}.json`).then(async (r) => ((await r.json()) as { meta: Title }).meta);
        whole.set(key, rest);
        rest.catch(() => whole.delete(key));
    }
    return rest.then((more) => ({ ...more, ...t, description: more.description, links: more.links, runtime: more.runtime, releaseInfo: more.releaseInfo, background: more.background, logo: more.logo }), () => t);
}

interface SavedItem {
    _id: string;
    type: string;
    name: string;
    poster?: string | null;
    removed?: boolean;
    temp?: boolean;
    _mtime?: string;
    state?: SavedState;
}

/** Stremio's saved library. It keeps recent titles in a bucket of their own. */
function saved(): SavedItem[] {
    return ["library_recent", "library"].flatMap((key) => {
        try {
            const bucket: { items?: Record<string, SavedItem> } | null = JSON.parse(localStorage.getItem(key) ?? "null");
            return Object.values(bucket?.items ?? {});
        } catch {
            return [];
        }
    });
}

export function minutes(ms: number): string {
    const total = Math.max(1, Math.round(ms / 60000));
    return total < 60 ? `${total} min` : `${Math.floor(total / 60)} h ${total % 60} min`;
}

/** "S1 E2", from a video id such as tt123:1:2. */
function episodeOf(videoId: string | null | undefined): string {
    const [, season, episode] = videoId?.match(/:(\d+):(\d+)$/) ?? [];
    return episode ? `S${season} E${episode}` : "";
}

/** What was left half watched, latest first. */
export async function continueWatching(): Promise<Title[]> {
    const preview = (await core()?.getState("continue_watching_preview")) as
        | { items?: Array<SavedItem & { progress?: number; deepLinks?: Links }> }
        | undefined;
    const states = new Map(saved().map((item) => [item._id, item.state]));
    return (preview?.items ?? []).map((item) => {
        const state = states.get(item._id) ?? item.state;
        const rest = (state?.duration ?? 0) - (state?.timeOffset ?? 0);
        const started = Boolean(state?.duration && state.timeOffset);
        return {
            id: item._id,
            type: item.type,
            name: item.name,
            poster: item.poster,
            deepLinks: item.deepLinks,
            progress: item.progress,
            left: [episodeOf(state?.video_id), started && rest > 0 ? `${minutes(rest)} left` : ""].filter(Boolean).join(" · "),
        };
    });
}

/** The library, last changed first. */
export function myList(count: number): Title[] {
    return saved()
        .filter((item) => !item.removed && !item.temp)
        .sort((a, b) => (b._mtime ?? "").localeCompare(a._mtime ?? ""))
        .slice(0, count)
        .map((item) => ({ id: item._id, type: item.type, name: item.name, poster: item.poster, inLibrary: true }));
}

export interface Playing {
    title?: string | null;
    metaItem: Loadable<Title & { videos?: Video[] }> | null;
    nextVideo: Video | null;
    selected: { streamRequest?: { path: { type: string; id: string } } | null; stream?: Stream } | null;
}

export const playing = async () => (await core()?.getState("player")) as Playing | undefined;

export const details = async () => (await core()?.getState("meta_details")) as Details | undefined;

/** How far the arrow keys skip in the player, in seconds: alone, and with Shift. */
export async function playerJumps(): Promise<{ long: number; short: number }> {
    const ctx = (await core()?.getState("ctx")) as { profile?: { settings?: { seekTimeDuration?: number; seekShortTimeDuration?: number } } } | undefined;
    const { seekTimeDuration = 10000, seekShortTimeDuration = 3000 } = ctx?.profile?.settings ?? {};
    return { long: seekTimeDuration / 1000, short: seekShortTimeDuration / 1000 };
}

/** Whether an account is signed in. */
export async function signedIn(): Promise<boolean> {
    const ctx = (await core()?.getState("ctx")) as { profile?: { auth?: unknown } } | undefined;
    return Boolean(ctx?.profile?.auth);
}

interface Fiber {
    memoizedProps?: Partial<Title> | null;
    return?: Fiber | null;
}

/** The title a poster shows: React keeps its data next to the element, and the link and image are the fallback. */
export function titleOf(item: Element): Title | null {
    const own = bound.get(item);
    if (own) return own;
    const key = Object.keys(item).find((k) => k.startsWith("__reactFiber$"));
    let fiber = key ? (item as unknown as Record<string, Fiber | null | undefined>)[key] : null;
    for (let i = 0; fiber && i < 4; i += 1, fiber = fiber.return) {
        const props = fiber.memoizedProps;
        if (typeof props?.id === "string" && typeof props.type === "string" && typeof props.name === "string") return props as Title;
    }
    const link = item.querySelector<HTMLAnchorElement>('a[href*="#/detail/"]');
    const [, type, id] = link?.hash.match(/^#\/detail\/([^/]+)\/([^/?]+)/) ?? [];
    if (!type || !id) return null;
    return { id: decodeURIComponent(id), type, name: link?.title ?? "", poster: item.querySelector("img")?.src };
}

export async function setInLibrary(t: Title, wanted: boolean): Promise<void> {
    await dispatch("Ctx", wanted ? { action: "AddToLibrary", args: t } : { action: "RemoveFromLibrary", args: t.id });
}
