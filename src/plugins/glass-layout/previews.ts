/**
 * The choices in Settings, shown rather than told: small windows with what is
 * on Home, each doing over and over what its choice does. A choice of several
 * is a row of them to press; one that is on or off has one beside its switch.
 */
import { artOf, boardRows, type Title } from "../../core/titles";
import { artwork, el, GLYPHS, icon, logo } from "../../core/ui";
import { createGlow } from "./glow";
import type { Key, Preference } from "./preferences";

const CLOSED_MS = 1400;
const OPEN_MS = 3200;
const CARDS = 4;

// ---------- Pieces ----------
export const bit = (className: string, ...inside: Array<Node | string>) => {
    const node = el("span", className);
    node.append(...inside);
    return node;
};
export const art = (t: Title | undefined, className = "") => {
    const name = `mg-mode-art ${className}`.trim();
    return t ? artwork(t, name, "card") : el("div", name);
};

function home(titles: Title[], featured = titles[CARDS + 1] ?? titles[0]): HTMLElement {
    const node = el("div", "mg-mode-home");
    const cards = el("div", "mg-mode-cards");
    for (let i = 1; i <= CARDS; i++) cards.append(art(titles[i]));
    node.append(art(featured, "mg-mode-hero"), cards);
    return node;
}

const bar = (side: string) => {
    const node = bit("mg-mode-bar", ...Array.from({ length: 4 }, () => bit("")));
    node.dataset.side = side;
    return node;
};

/** Something playing, and what lies over it. */
function film(t: Title | undefined, ...over: Node[]): HTMLElement {
    const node = el("div", "mg-mode-film");
    node.append(art(t), ...over);
    return node;
}

export const track = () => bit("mg-mode-track", bit("mg-mode-head"));
const controls = () => bit("mg-mode-card", bit("mg-mode-keys", icon(GLYPHS.behind), icon(GLYPHS.pause), icon(GLYPHS.ahead)), track());
const tiles = () => ["one", "two", "three", "four"].map((at) => bit(`mg-mode-tile mg-mode-${at}`));

function widget(t: Title | undefined, label: string, big: string, small: string): HTMLElement {
    return film(t, bit("mg-mode-widget", bit("", label), bit("mg-mode-big", big), bit("", small)));
}

// ---------- One for each choice ----------
type Scene = (titles: Title[], value: string) => Node[];
const clock = (at: number) => new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
/** Without AM or PM, as on the widget. */
const short = (at: number) => clock(at).replace(/\s*[ap]\.?m\.?$/i, "");

const SCENES: Record<Key, Scene> = {
    appearance: (titles, value) => {
        const half = (look: string) => {
            const node = el("div", "mg-mode-look");
            node.dataset.look = look;
            node.append(bar("top"), home(titles));
            return node;
        };
        return value === "auto" ? [half("dark"), half("light")] : [half(value)];
    },
    barPosition: (titles, value) => [home(titles), bar(value)],
    ambient: (titles) => {
        const glow = createGlow();
        if (titles[0]) glow.light(artOf(titles[0]));
        return [glow.node, home(titles, titles[0])];
    },
    rotateFeatured: (titles) => {
        const node = home(titles, titles[0]);
        node.firstElementChild?.append(art(titles[5], "mg-mode-second"), bit("mg-mode-dots", bit(""), bit("")));
        return [node];
    },
    titleView: (titles, value) => {
        const title = el("div", "mg-mode-title");
        title.dataset.view = value;
        const picture = art(titles[0]);
        if (titles[0]) picture.append(logo(titles[0], "span", "mg-mode-logo"));
        title.append(picture, bit("mg-mode-play"), bit("mg-mode-line"), bit("mg-mode-line"));
        return [home(titles), title];
    },
    trailers: (titles) => {
        const node = film(titles[2], bit("mg-mode-corner", icon(GLYPHS.mute)), track());
        node.classList.add("mg-mode-trailer");
        return [node];
    },
    quickLook: (titles) => [home(titles), bit("mg-mode-peek", art(titles[2]), bit("mg-mode-line"), bit("mg-mode-line"))],
    hoverDetails: (titles) => [home(titles), bit("mg-mode-peek", art(titles[4]), bit("mg-mode-line"), bit("mg-mode-line"))],
    people: (titles) => [film(titles[2], bit("mg-mode-people", bit(""), bit(""), bit(""), bit("")))],
    skipIntro: (titles, value) => {
        const played = track();
        played.dataset.skip = value;
        return [film(titles[4], ...(value === "off" ? [] : [bit("mg-mode-skip", value === "auto" ? "Skipped" : "Skip intro")]), played)];
    },
    pauseScreen: (titles) => {
        const words = bit("mg-mode-paused", bit("mg-mode-line"), bit("mg-mode-line"));
        if (titles[5]) words.prepend(logo(titles[5], "span", "mg-mode-logo"));
        return [film(titles[5], words)];
    },
    playerWidgets: (titles) => [film(titles[3], controls(), ...tiles())],
    widgetsPlaying: (titles) => [film(titles[1], controls(), ...tiles())],
    widgetClock: (titles) => [widget(titles[2], new Date().toLocaleDateString(undefined, { weekday: "long" }), String(new Date().getDate()), clock(Date.now()))],
    widgetEnds: (titles) => [widget(titles[3], "Ends at", short(Date.now() + 42 * 60_000), "42 min left")],
    widgetNext: (titles) => [widget(titles[4], "Up next", "E5", "Season 1")],
    widgetSleep: (titles) => [widget(titles[5], "Sleep timer", "30", "min to go")],
    widgetWeather: (titles) => [widget(titles[1], "Weather", "18°", "Clear")],
};

let shots: Promise<Title[]> | null = null;
/** Titles with a picture, from both of Home's first rows. */
export const pictures = () =>
    (shots ??= boardRows().then(({ rows }) => {
        const titles = rows.slice(0, 2).flatMap((row) => row.titles.slice(0, 12)).filter(artOf);
        if (titles.length === 0) shots = null; // Not here yet: ask again next time.
        return titles;
    }));

const DRAW_MS = 4;
const undrawn: Array<() => void> = [];

/** Settings has dozens of these: a few are drawn each frame, from the top, so that opening it doesn't stutter. */
function drawSoon(draw: () => void): void {
    if (undrawn.push(draw) > 1) return;
    const some = () => {
        const until = performance.now() + DRAW_MS;
        do undrawn.shift()?.();
        while (undrawn.length && performance.now() < until);
        if (undrawn.length) requestAnimationFrame(some);
    };
    requestAnimationFrame(some);
}

function screen(key: Key, value: string): HTMLElement {
    const node = el("div", "mg-mode-screen");
    node.setAttribute("aria-hidden", "true");
    // Each choice starts further down the list, so that not all show the same film.
    const from = (Object.keys(SCENES).indexOf(key) * 3) % 12;
    let titles: Title[] = [];
    let drawn = false;
    const draw = () => {
        drawn = true;
        node.replaceChildren(...SCENES[key]([...titles.slice(from), ...titles.slice(0, from)], value));
    };
    drawSoon(draw);
    void pictures().then((found) => {
        titles = found;
        // Still waiting for its turn: it is drawn with its pictures then.
        if (drawn && titles.length) drawSoon(draw);
    });
    return node;
}

/** Turn `node` open and closed for as long as it is on screen; open and still where motion is reduced. */
function play(node: HTMLElement): void {
    let timer = 0;
    const turn = (open: boolean) => {
        node.toggleAttribute("data-open", open);
        timer = window.setTimeout(() => turn(!open), open ? OPEN_MS : CLOSED_MS);
    };
    new IntersectionObserver(([seen]) => {
        clearTimeout(timer);
        if (!seen?.isIntersecting || matchMedia("(prefers-reduced-motion: reduce)").matches) node.dataset.open = "";
        else turn(false);
    }).observe(node);
}

/** A window for each choice. Press one to pick it. */
export function choicePreview(p: Preference, now: string, changed: (value: string) => void): HTMLElement {
    const node = el("div", "mg-modes");
    node.setAttribute("role", "radiogroup");
    node.setAttribute("aria-label", p.label);
    const modes = (p.options ?? []).map(({ value, label }) => {
        const mode = el("button", "mg-mode");
        mode.type = "button";
        mode.setAttribute("role", "radio");
        const words = el("span", "mg-mode-name");
        words.append(icon(GLYPHS.check), label);
        mode.append(screen(p.key, value), words);
        mode.addEventListener("click", () => pick(value));
        return { value: value as string, mode };
    });
    const pick = (chosen: string, tell = true) => {
        for (const { value, mode } of modes) {
            mode.setAttribute("aria-checked", String(value === chosen));
            mode.tabIndex = value === chosen ? 0 : -1;
        }
        if (tell) changed(chosen);
    };
    pick(now, false);
    node.addEventListener("keydown", (event) => {
        const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!by) return;
        event.preventDefault();
        const next = modes[(modes.findIndex(({ mode }) => mode === document.activeElement) + by + modes.length) % modes.length];
        next?.mode.focus();
        if (next) pick(next.value);
    });
    node.append(...modes.map(({ mode }) => mode));
    play(node);
    return node;
}

/** One window that does it while [data-on], and doesn't otherwise. */
export function switchPreview(key: Key, on: boolean): HTMLElement {
    const node = el("div", "mg-shown");
    node.toggleAttribute("data-on", on);
    node.dataset.shows = key;
    node.append(screen(key, ""));
    play(node);
    return node;
}
