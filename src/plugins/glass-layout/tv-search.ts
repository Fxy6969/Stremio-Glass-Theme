/**
 * Search in TV Mode: the bar's search button becomes a field, and the page a
 * keyboard for the arrows with the titles found beneath it. A real keyboard
 * types into it from anywhere.
 */
import { cinemeta, findTitles, type Title } from "../../core/titles";
import { button, el, GLYPHS, icon } from "../../core/ui";
import { once, rowOf } from "./pages";
import { routeOf } from "./route";

const DELAY_MS = 220;
const FOUND = 20;
const RECENT = "mg-searches";
const RECENT_COUNT = 8;
const KEYS = ["ABCDEFGHIJKLM", "NOPQRSTUVWXYZ", "0123456789"];

function recent(): string[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(RECENT) ?? "[]");
        return Array.isArray(saved) ? saved.filter((one): one is string => typeof one === "string") : [];
    } catch {
        return [];
    }
}
const keepRecent = (list: string[]) => localStorage.setItem(RECENT, JSON.stringify(list.slice(0, RECENT_COUNT)));

let shut: (() => void) | null = null;
export const closeTvSearch = () => shut?.();

export function openTvSearch(): void {
    const bar = document.querySelector<HTMLElement>(".mg-bar");
    const find = bar?.querySelector<HTMLElement>(".mg-tv-find");
    if (shut || !bar || !find) return;

    const field = el("label", "mg-tv-field");
    const input = el("input", "");
    input.type = "text";
    input.placeholder = "Films, shows, anime";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("aria-label", "Search titles");
    const clear = button("Clear", icon(GLYPHS.close), "round", () => write(""));
    clear.classList.replace("mg-round", "mg-tv-clear");
    field.append(icon(GLYPHS.search), input, clear);

    const layer = el("main", "mg-tv-search");
    layer.setAttribute("aria-label", "Search");
    const keys = el("div", "mg-tv-keys");
    keys.setAttribute("role", "group");
    keys.setAttribute("aria-label", "Keyboard");
    const cap = (label: string, press: () => void, glyph?: string) => {
        const node = el("button", "mg-tv-cap", glyph ? undefined : label);
        node.type = "button";
        node.setAttribute("aria-label", label);
        if (glyph) node.append(icon(glyph));
        node.addEventListener("click", press);
        return node;
    };
    KEYS.forEach((letters, i) => {
        const line = el("div", "mg-tv-line");
        line.append(...[...letters].map((letter) => cap(letter, () => write(input.value + letter.toLowerCase()))));
        if (i === KEYS.length - 1) {
            const space = cap("Space", () => write(`${input.value} `));
            space.classList.add("mg-tv-wide");
            line.append(space, cap("Delete", () => write(input.value.slice(0, -1)), GLYPHS.erase));
        }
        keys.append(line);
    });
    const found = el("div", "mg-tv-found");
    layer.append(keys, found);

    // ---------- What is found ----------
    let timer = 0;
    let turn = new AbortController();
    const showRecent = () => {
        const words = recent();
        if (!words.length) return [];
        const row = el("section", "mg-tv-recent");
        row.append(el("h2", "mg-row-title", "Recent searches"));
        const chips = el("div", "mg-tv-chips");
        for (const word of words) {
            const chip = el("span", "mg-tv-chip");
            const again = cap(word, () => write(word));
            again.className = "mg-tv-word";
            const forget = cap(
                `Forget ${word}`,
                () => {
                    const next = chip.nextElementSibling ?? chip.previousElementSibling;
                    keepRecent(recent().filter((one) => one !== word));
                    (next?.querySelector<HTMLElement>(".mg-tv-word") ?? keys.querySelector<HTMLElement>("button"))?.focus();
                    if (chips.children.length === 1) row.remove();
                    else chip.remove();
                },
                GLYPHS.close,
            );
            forget.className = "mg-tv-forget";
            chip.append(again, forget);
            chips.append(chip);
        }
        row.append(chips);
        return [row];
    };
    const suggest = async (signal: AbortSignal) => {
        found.replaceChildren(...showRecent());
        const rows = await Promise.allSettled([
            once("movies/Trending", () => cinemeta("movie", "top", "Trending")),
            once("shows/Trending", () => cinemeta("series", "top", "Trending")),
        ]);
        if (signal.aborted) return;
        rows.forEach((row, i) => {
            if (row.status === "fulfilled") found.append(rowOf({ ...row.value, name: i ? "Trending shows" : "Trending movies", href: null }));
        });
    };
    const search = async (query: string, signal: AbortSignal) => {
        try {
            const [movies, shows] = await Promise.all((["movie", "series"] as const).map((type) => findTitles(type, query, signal)));
            if (signal.aborted) return;
            const rows = ([["Movies", movies], ["Shows", shows]] as Array<[string, Title[]]>).filter(([, titles]) => titles.length);
            found.replaceChildren(...rows.map(([name, titles]) => rowOf({ key: name, name, titles: titles.slice(0, FOUND) })));
            if (rows.length) return;
            const none = el("div", "mg-tv-none");
            none.setAttribute("role", "status");
            none.append(icon(GLYPHS.search), el("h2", "", "No matches"), el("p", "", `Nothing found for “${query}”`));
            found.replaceChildren(none);
        } catch (error) {
            if (signal.aborted) return;
            found.replaceChildren(el("p", "mg-tv-none", "Search did not answer. Try again in a moment."));
            StremioEnhancedAPI.logger.warn(`Search failed: ${error}`);
        }
    };
    const changed = () => {
        clearTimeout(timer);
        turn.abort();
        turn = new AbortController();
        const { signal } = turn;
        const query = input.value.trim();
        clear.hidden = !input.value;
        if (!query) return void suggest(signal);
        timer = window.setTimeout(() => void search(query, signal), DELAY_MS);
    };
    const write = (text: string) => {
        input.value = text;
        changed();
    };

    // ---------- Coming and going ----------
    const opened = location.hash;
    const key = (event: KeyboardEvent) => {
        const route = routeOf();
        if (event.metaKey || event.ctrlKey || event.altKey || route === "detail" || route === "player") return;
        if (document.querySelector(".mg-menu, .mg-palette")) return;
        const typing = event.target === input;
        if (event.key === "Escape") close();
        else if (typing && event.key === "Enter") found.querySelector<HTMLElement>(".mg-card")?.focus();
        else if (typing) return event.stopPropagation(); // Letters are not Stremio's shortcuts.
        else if (event.key === "Backspace") write(input.value.slice(0, -1));
        else if (event.key.length === 1 && (event.key !== " " || !(event.target as Element).closest("button, a"))) write(input.value + event.key);
        else return;
        event.preventDefault();
        event.stopPropagation();
    };
    const left = () => {
        const route = routeOf();
        if (route !== "detail" && route !== "player" && location.hash !== opened) close(false);
    };
    const tab = (event: Event) => (event.target as Element).closest(".mg-tab") && close(false);
    // Opening a title is what makes a search worth remembering.
    found.addEventListener("click", (event) => {
        const query = input.value.trim();
        if (query && (event.target as Element).closest(".mg-card")) keepRecent([query, ...recent().filter((one) => one !== query)]);
    });
    input.addEventListener("input", changed);
    window.addEventListener("keydown", key, true);
    window.addEventListener("hashchange", left);
    bar.addEventListener("click", tab);
    find.replaceWith(field);
    bar.dataset.searching = "";
    bar.after(layer);
    changed();
    input.focus({ preventScroll: true });

    const close = (back = true) => {
        shut = null;
        clearTimeout(timer);
        turn.abort();
        window.removeEventListener("keydown", key, true);
        window.removeEventListener("hashchange", left);
        bar.removeEventListener("click", tab);
        delete bar.dataset.searching;
        field.replaceWith(find);
        layer.remove();
        if (back) find.focus({ preventScroll: true });
    };
    shut = close;
}
