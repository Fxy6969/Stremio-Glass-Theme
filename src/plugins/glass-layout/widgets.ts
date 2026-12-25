/**
 * The player's widgets: glass tiles around the controls, each of which can be
 * dragged anywhere, taken away and put back. Which are on is a preference;
 * where they are is kept here, as a distance from the middle of the window.
 */
import type { Cleanup } from "../../core/dom";
import { minutes, type Title, type Video } from "../../core/titles";
import { button, el, GLYPHS, icon, picture } from "../../core/ui";
import { onPreference, preference, setPreference, type Key } from "./preferences";
import { cityNow, setCity, weatherNow } from "./weather";

export interface Scene {
    container: HTMLElement;
    film(): HTMLVideoElement | null;
    now(): { meta?: Title; next?: Video };
    playNext(): void;
    pause(): void;
    /** Something made of glass has moved. */
    moved(): void;
}

type Id = "clock" | "ends" | "next" | "sleep" | "weather";
type Spot = [number, number];

const KEYS: Record<Id, Key> = { clock: "widgetClock", ends: "widgetEnds", next: "widgetNext", sleep: "widgetSleep", weather: "widgetWeather" };
const NAMES: Record<Id, string> = { clock: "Clock", ends: "Time left", next: "Up next", sleep: "Sleep timer", weather: "Weather" };
const IDS = Object.keys(KEYS) as Id[];
/** In steps from the controls: beside them in one row, or in two where the window is narrow. */
const ROW: Record<Id, Spot> = { clock: [-2, 0], ends: [-1, 0], next: [1, 0], sleep: [2, 0], weather: [0, 1] };
const STACK: Record<Id, Spot> = { clock: [-1, -0.5], ends: [-1, 0.5], next: [1, -0.5], sleep: [1, 0.5], weather: [0, 1.13] };
const ROW_FITS = 1008;
const TILE = 128;
const STEP = TILE + 16;
const CARD = 400;
const BELOW = 160;
/** A window this low is a picture in a corner: the controls keep to its foot. */
const LOW = 400;

const PLACES = "mg-widgets";
const EDGE = 16;
const SNAP = 10;
const DRAG = 6;
const SLEEP_MIN = [15, 30, 45, 60];
const ICONS = { sleep: GLYPHS.moon };

const readPlaces = (): Record<string, Spot> => {
    try {
        return JSON.parse(localStorage.getItem(PLACES) ?? "{}");
    } catch {
        return {};
    }
};

export function mountWidgets(scene: Scene): { card(bar: HTMLElement): void; arrange(): void; tick(): void; stop: Cleanup } {
    const { container } = scene;
    const layer = el("div", "mg-widgets");
    const tiles = new Map<Id, HTMLElement>();
    const stops: Cleanup[] = [];
    let places = readPlaces();
    let card: HTMLElement | null = null;
    let arranging = false;

    // ---------- Places ----------
    const home = (id: string): Spot => {
        if (id === "card") return [0, innerHeight < LOW ? innerHeight : 0];
        const spot = (innerWidth >= ROW_FITS ? ROW : STACK)[id as Id];
        if (!spot) return [0, 0];
        const [x, y] = spot;
        return [x && Math.sign(x) * (CARD / 2 + EDGE + TILE / 2 + (Math.abs(x) - 1) * STEP), y === 1 || y > 1 ? y * BELOW : y * STEP];
    };
    const put = (node: HTMLElement, id: string, [x, y]: Spot) => {
        const sideways = Math.max(0, container.clientWidth / 2 - node.offsetWidth / 2 - EDGE);
        const upright = Math.max(0, container.clientHeight / 2 - node.offsetHeight / 2 - EDGE);
        const at: Spot = [Math.min(Math.max(x, -sideways), sideways), Math.min(Math.max(y, -upright), upright)];
        node.style.setProperty("--mg-x", `${Math.round(at[0])}px`);
        node.style.setProperty("--mg-y", `${Math.round(at[1])}px`);
        node.dataset.mgAt = at.map(Math.round).join(" ");
        node.dataset.mgWidget = id;
        return at;
    };
    const placeAll = () => {
        for (const [id, node] of tiles) {
            put(node, id, places[id] ?? home(id));
            node.toggleAttribute("data-free", !places[id]);
        }
        if (card) put(card, "card", places.card ?? home("card"));
        scene.moved();
    };
    const keep = (id: string, at: Spot) => {
        places[id] = at.map(Math.round) as Spot;
        tiles.get(id as Id)?.removeAttribute("data-free");
        localStorage.setItem(PLACES, JSON.stringify(places));
    };
    const spotOf = (node: HTMLElement) => (node.dataset.mgAt ?? "0 0").split(" ").map(Number) as Spot;

    /** Line up with the middle of the window and with the edges and middles of the others. */
    const snapped = (node: HTMLElement, [x, y]: Spot): Spot => {
        const others = [...tiles.values(), card].filter((n): n is HTMLElement => Boolean(n) && n !== node);
        const along = (value: number, half: number, axis: 0 | 1) => {
            const lines = [0];
            for (const o of others) {
                const middle = spotOf(o)[axis];
                const reach = (axis ? o.offsetHeight : o.offsetWidth) / 2;
                lines.push(middle, middle - reach + half, middle + reach - half, middle - reach - EDGE - half, middle + reach + EDGE + half);
            }
            const near = lines.reduce((best, line) => (Math.abs(line - value) < Math.abs(best - value) ? line : best));
            return Math.abs(near - value) <= SNAP ? near : value;
        };
        return [along(x, node.offsetWidth / 2, 0), along(y, node.offsetHeight / 2, 1)];
    };

    const draggable = (node: HTMLElement, id: string): Cleanup => {
        const down = (event: PointerEvent) => {
            if (event.button !== 0 || (event.target as Element).closest('button, input, [class*="slider-"], [class*="button-container-"]')) return;
            const from = spotOf(node);
            let moved = false;
            let frame = 0;
            let by: Spot = [0, 0];
            // A mouse reports far more often than the screen draws.
            const follow = () => {
                frame = 0;
                put(node, id, snapped(node, [from[0] + by[0], from[1] + by[1]]));
                scene.moved();
            };
            const move = (e: PointerEvent) => {
                const [dx, dy] = [e.clientX - event.clientX, e.clientY - event.clientY];
                if (!moved && Math.hypot(dx, dy) < DRAG) return;
                moved = true;
                node.dataset.mgDragging = "";
                by = [dx, dy];
                frame ||= requestAnimationFrame(follow);
            };
            const up = () => {
                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", up);
                window.removeEventListener("pointercancel", up);
                delete node.dataset.mgDragging;
                if (frame) {
                    cancelAnimationFrame(frame);
                    follow();
                }
                if (!moved) return;
                keep(id, spotOf(node));
                // The click that ends a drag is not one on the tile.
                const swallow = (e: Event) => {
                    e.stopPropagation();
                    e.preventDefault();
                };
                window.addEventListener("click", swallow, { capture: true, once: true });
                setTimeout(() => window.removeEventListener("click", swallow, true));
            };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
            window.addEventListener("pointercancel", up);
        };
        const key = (event: KeyboardEvent) => {
            const by: Record<string, Spot> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            const step = by[event.key];
            if (!arranging || !step || event.target !== node) return;
            event.preventDefault();
            event.stopPropagation();
            const [x, y] = spotOf(node);
            keep(id, put(node, id, [x + step[0] * EDGE, y + step[1] * EDGE]));
            scene.moved();
        };
        node.addEventListener("pointerdown", down);
        node.addEventListener("keydown", key);
        return () => {
            node.removeEventListener("pointerdown", down);
            node.removeEventListener("keydown", key);
        };
    };

    // ---------- What is on them ----------
    let sleepAt = 0;
    let sleepEnd = false;
    let sleepFor = -1;
    const turnSleep = () => {
        sleepFor = sleepFor + 1 > SLEEP_MIN.length ? -1 : sleepFor + 1;
        sleepEnd = sleepFor === SLEEP_MIN.length;
        sleepAt = SLEEP_MIN[sleepFor] ? Date.now() + SLEEP_MIN[sleepFor] * 60_000 : 0;
        draw();
    };

    interface Face {
        label: string;
        big: string;
        line: string;
        small?: string;
        glyph?: string;
        progress?: number;
        picture?: string | null;
        act?: () => void;
        says?: string;
    }
    const rest = () => {
        const f = scene.film();
        return f && f.duration > 0 ? ((f.duration - f.currentTime) * 1000) / (f.playbackRate || 1) : null;
    };
    const clock = (at: number) => new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    /** Without AM or PM, which a tile has no room for. */
    const short = (at: number) =>
        new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" })
            .formatToParts(at)
            .filter((p) => p.type !== "dayPeriod")
            .map((p) => p.value)
            .join("")
            .trim();
    let sky: Face = { label: "Weather", big: "–", line: "" };
    const faces: Record<Id, () => Face> = {
        clock: () => {
            const today = new Date();
            return {
                label: today.toLocaleDateString(undefined, { weekday: "long" }),
                big: String(today.getDate()),
                line: clock(Date.now()),
                small: today.toLocaleDateString(undefined, { month: "long" }),
            };
        },
        ends: () => {
            const left = rest();
            const f = scene.film();
            return left === null || !f
                ? { label: "Ends at", big: "–", line: "" }
                : { label: "Ends at", big: short(Date.now() + left), line: `${minutes(left)} left`, progress: (f.currentTime / f.duration) * 100 };
        },
        next: () => {
            const { meta, next } = scene.now();
            if (next) {
                return {
                    label: "Up next",
                    big: next.episode != null ? `E${next.episode}` : "Next",
                    line: next.title,
                    small: next.season != null ? `Season ${next.season}` : "",
                    picture: next.thumbnail,
                    act: scene.playNext,
                    says: `Play the next episode, ${next.title}`,
                };
            }
            const rating = meta?.links?.find((l) => l.category === "imdb")?.name;
            return { label: rating ? "IMDb rating" : "Now playing", big: rating ?? (meta?.releaseInfo ?? "–"), line: meta?.name ?? "", small: meta?.links?.find((l) => l.category === "Genres")?.name };
        },
        sleep: () => ({
            label: "Sleep timer",
            big: sleepAt ? `${Math.max(1, Math.ceil((sleepAt - Date.now()) / 60_000))}` : sleepEnd ? "End" : "Off",
            line: sleepAt ? "minutes to go" : sleepEnd ? "then it pauses" : "Click to set",
            small: sleepAt ? `Pauses at ${clock(sleepAt)}` : "",
            glyph: ICONS.sleep,
            act: turnSleep,
            says: "Change the sleep timer",
        }),
        weather: () => sky,
    };
    const readSky = () => {
        const city = cityNow();
        if (!city) sky = { label: "Weather", big: "–", line: "" };
        else {
            weatherNow()
                .then((w) => {
                    sky = w ? { label: w.city, big: `${w.now}°`, line: w.sky, small: `H: ${w.high}°  L: ${w.low}°` } : { label: city, big: "–", line: "City not found" };
                    draw();
                })
                .catch(() => {
                    sky = { label: city, big: "–", line: "No weather now" };
                    draw();
                });
        }
    };
    const cityField = () => {
        const field = el("input", "mg-tile-city");
        field.placeholder = "Your city";
        field.setAttribute("aria-label", "City for the weather");
        field.value = cityNow();
        // Stremio's shortcuts would take the keys.
        for (const type of ["keydown", "keyup", "keypress"]) field.addEventListener(type, (event) => event.stopPropagation());
        field.addEventListener("change", () => {
            setCity(field.value);
            readSky();
            tiles.get("weather")?.removeAttribute("data-key");
            draw();
        });
        field.addEventListener("keydown", (event) => event.key === "Enter" && field.blur());
        return field;
    };

    const draw = () => {
        for (const [id, node] of tiles) {
            const face = faces[id]();
            const asks = id === "weather" && (arranging || !cityNow());
            const key = JSON.stringify([face.label, face.big, face.line, face.small, face.picture, Math.round(face.progress ?? 0), Boolean(face.act), asks, arranging]);
            if (node.dataset.key === key) continue;
            if (asks && node.contains(document.activeElement)) continue;
            node.dataset.key = key;
            const tile = node.firstElementChild as HTMLElement;
            // The glass keeps its canvas inside the tile, so only the face is replaced.
            const side = el("div", "mg-tile-face");
            const big = el("strong", "mg-tile-big", face.big);
            if (face.glyph) big.append(icon(face.glyph));
            side.append(el("span", "mg-tile-label", face.label), big);
            if (asks) side.append(cityField());
            else side.append(el("span", "mg-tile-line", face.line), el("span", "mg-tile-small", face.small ?? ""));
            if (face.progress !== undefined) {
                const track = el("span", "mg-tile-track");
                track.style.setProperty("--mg-progress", `${face.progress}%`);
                side.append(track);
            }
            if (face.picture) {
                const shot = el("div", "mg-tile-picture");
                shot.append(picture(face.picture, ""));
                side.prepend(shot);
            }
            tile.querySelector(".mg-tile-face")?.remove();
            tile.append(side);
            const acts = Boolean(face.act) && !arranging;
            tile.toggleAttribute("data-acts", acts);
            for (const [name, value] of Object.entries({ role: "button", tabindex: "0", "aria-label": `${face.says}. ${face.label}: ${face.big} ${face.line}` })) {
                if (acts) tile.setAttribute(name, value);
                else tile.removeAttribute(name);
            }
        }
    };

    const add = (id: Id) => {
        const node = el("div", "mg-spot");
        const tile = el("div", "mg-tile");
        tile.dataset.mgGlass = "tile";
        tile.addEventListener("click", () => !arranging && faces[id]().act?.());
        tile.addEventListener("keydown", (event) => {
            if (arranging || event.target !== tile || (event.key !== "Enter" && event.key !== " ")) return;
            event.preventDefault();
            event.stopPropagation();
            faces[id]().act?.();
        });
        const remove = button(`Remove ${NAMES[id].toLowerCase()}`, icon("M6 12h12"), "round", () => setPreference(KEYS[id], false as never));
        remove.classList.add("mg-tile-remove");
        node.append(tile, remove);
        layer.append(node);
        tiles.set(id, node);
        stops.push(draggable(node, id));
    };

    // ---------- Arranging ----------
    const tray = el("div", "mg-tray");
    tray.dataset.mgGlass = "panel";
    const drawTray = () => {
        const off = IDS.filter((id) => !preference(KEYS[id]));
        tray.querySelector(".mg-tray-face")?.remove();
        const face = el("div", "mg-tray-face");
        face.append(
            el("span", "", off.length ? "Drag to move" : "Drag to move. Every widget is on."),
            ...off.map((id) => button(NAMES[id], icon(GLYPHS.plus), "plain", () => setPreference(KEYS[id], true as never))),
            button(preference("widgetsPlaying") ? "Hide while playing" : "Show while playing", icon(preference("widgetsPlaying") ? GLYPHS.hide : GLYPHS.eye), "plain", () =>
                setPreference("widgetsPlaying", !preference("widgetsPlaying")),
            ),
            button("Reset", null, "plain", () => {
                places = {};
                localStorage.removeItem(PLACES);
                placeAll();
            }),
            button("Done", null, "primary", () => arrange(false)),
        );
        tray.append(face);
    };
    const escape = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        arrange(false);
    };
    const arrange = (on: boolean) => {
        arranging = on;
        container.toggleAttribute("data-mg-arranging", on);
        for (const [id, node] of tiles) {
            if (on) {
                node.tabIndex = 0;
                node.setAttribute("aria-label", `${NAMES[id]}. Move it with the arrow keys.`);
                node.setAttribute("role", "group");
            } else ["tabindex", "aria-label", "role"].forEach((name) => node.removeAttribute(name));
        }
        if (on) {
            drawTray();
            layer.append(tray);
            window.addEventListener("keydown", escape, true);
        } else {
            tray.remove();
            window.removeEventListener("keydown", escape, true);
        }
        draw();
        scene.moved();
    };

    const sync = () => {
        if (!container.isConnected) return;
        for (const id of IDS) {
            const on = Boolean(preference(KEYS[id]));
            if (on && !tiles.has(id)) add(id);
            else if (!on && tiles.has(id)) {
                tiles.get(id)?.remove();
                tiles.delete(id);
            }
        }
        if (tiles.has("weather")) readSky();
        draw();
        placeAll();
        if (arranging) arrange(true);
    };
    onPreference((key) => key.startsWith("widget") && sync());
    container.append(layer);
    // Stremio takes a click for "pause" and two for "full screen".
    // Stremio pauses on a click, and doubles the speed while the button is held: neither is meant for a widget.
    for (const type of ["mousedown", "click", "dblclick"]) layer.addEventListener(type, (event) => event.stopPropagation());
    const resized = new ResizeObserver(placeAll);
    resized.observe(container);
    sync();

    return {
        card(bar) {
            card = bar;
            stops.push(draggable(bar, "card"));
            placeAll();
        },
        arrange: () => arrange(!arranging),
        tick() {
            draw();
            const left = rest();
            if ((sleepAt && Date.now() >= sleepAt) || (sleepEnd && left !== null && left < 1500)) {
                sleepAt = 0;
                sleepEnd = false;
                sleepFor = -1;
                scene.pause();
            }
        },
        stop() {
            window.removeEventListener("keydown", escape, true);
            resized.disconnect();
            stops.forEach((stop) => stop());
            layer.remove();
        },
    };
}
