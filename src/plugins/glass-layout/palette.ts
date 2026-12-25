/**
 * The command bar, from Cmd/Ctrl+K, both Command keys at once, or the search
 * button. It finds titles (in Cinemeta, Stremio's own catalog), opens pages,
 * turns settings, and knows a trick or two. The rest of a word it is sure of
 * stands ready behind what is typed; Tab takes it.
 */
import { el, GLYPHS, icon } from "../../core/ui";
import { commands, fit, recentCommands, refreshRecent, type Command } from "./commands";
import { confetti, snow } from "./effects";
import { mountShimmer, SUGGESTIONS } from "./suggestions";

interface Meta {
    id: string;
    type: string;
    name: string;
    poster?: string;
    releaseInfo?: string;
    imdbRating?: string;
}

const CINEMETA = "https://v3-cinemeta.strem.io/catalog";
const SEARCH_DELAY_MS = 180;
const TITLES_PER_TYPE = 4;

async function searchType(type: "movie" | "series", query: string, signal: AbortSignal): Promise<Meta[]> {
    const response = await fetch(`${CINEMETA}/${type}/top/search=${encodeURIComponent(query)}.json`, { signal });
    if (!response.ok) return [];
    const body: { metas?: Meta[] } = await response.json();
    return (body.metas ?? []).slice(0, TITLES_PER_TYPE);
}

const go = (hash: string) => () => {
    location.hash = hash;
};

let shut: (() => void) | null = null;
export const isPaletteOpen = () => shut !== null;
export const closePalette = () => shut?.();

export function openPalette(): void {
    if (shut) return;
    const returnFocus = document.activeElement;
    let items: Command[] = [];
    let titles: Command[] = [];
    let active = 0;
    let searchTimer = 0;
    let searchAbort: AbortController | undefined;

    const backdrop = el("div", "mg-palette-backdrop");
    const dialog = el("div", "mg-palette");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", "Command bar");

    const field = el("label", "mg-palette-field");
    const lead = el("span", "mg-palette-lead");
    lead.append(icon(GLYPHS.search));
    const entry = el("span", "mg-palette-entry");
    const ghost = el("span", "mg-palette-ghost");
    ghost.setAttribute("aria-hidden", "true");
    const input = el("input", "mg-palette-input");
    input.type = "text";
    input.setAttribute("aria-label", "Search titles, pages and settings");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "true");
    input.setAttribute("aria-autocomplete", "both");
    input.setAttribute("aria-controls", "mg-palette-list");
    input.autocomplete = "off";
    input.spellcheck = false;
    entry.append(ghost, input);
    field.append(lead, entry);

    const chips = el("div", "mg-palette-chips");
    for (const [label, glyph, run] of [
        ["Home", GLYPHS.home, go("#/")],
        ["Movies", GLYPHS.movies, go("#/?tab=movies")],
        ["Shows", GLYPHS.shows, go("#/?tab=shows")],
        ["Library", GLYPHS.library, go("#/library")],
        ["Settings", GLYPHS.settings, go("#/settings")],
        ["Confetti", GLYPHS.party, confetti],
        ["Snow", GLYPHS.snow, snow],
    ] as Array<[string, string, () => void]>) {
        const chip = el("button", "mg-palette-chip");
        chip.type = "button";
        chip.tabIndex = -1; // Each is in the list too, where the keys are.
        chip.setAttribute("aria-label", label);
        chip.dataset.mgTip = label;
        chip.append(icon(glyph));
        chip.addEventListener("click", () => {
            close();
            run();
        });
        chips.append(chip);
    }

    const list = el("ul", "mg-palette-list");
    list.id = "mg-palette-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Results");

    const indexAt = (event: Event) => Number((event.target as Element).closest?.('[role="option"]')?.id.replace("mg-palette-item-", "") ?? -1);
    // Moving, not just being there: rows sliding by under a still pointer don't count.
    list.addEventListener("pointermove", (event) => {
        const index = indexAt(event);
        if (index >= 0 && index !== active) setActive(index);
    });
    list.addEventListener("click", (event) => choose(indexAt(event)));

    const footer = el("div", "mg-palette-footer");
    const hint = (key: string, label: string) => {
        const node = el("span", "");
        node.append(label, el("kbd", "", key));
        return node;
    };

    /** The rest of the best match, when it starts with what is typed. */
    const completed = (): Command | undefined => {
        const typed = input.value;
        if (!typed) return undefined;
        return [items[active], ...items].find((i) => i?.title.toLowerCase().startsWith(typed.toLowerCase()) && i.title.length > typed.length);
    };
    const showGhost = () => {
        const rest = completed()?.title.slice(input.value.length) ?? "";
        // Typed text again, unseen, puts the rest where it belongs.
        const typed = el("span", "", input.value);
        ghost.replaceChildren(...(rest ? [typed, rest] : []));
        const item = items[active];
        footer.replaceChildren(
            ...(rest ? [hint("⇥", "Fill in")] : []),
            hint("esc", "Close"),
            ...(item ? [hint("↵", item.verb)] : []),
        );
    };

    const collect = () => {
        const query = input.value.trim();
        if (!query) return [...recentCommands(), ...commands()];
        const found = commands()
            .map((c) => ({ c, score: fit(c, query) }))
            .filter((f) => f.score > 0)
            .sort((a, b) => b.score - a.score);
        const sure = query.length > 1 ? found.filter((f) => f.score === 3) : [];
        return [
            ...sure.map(({ c }) => ({ ...c, section: "Best match" })),
            ...titles,
            ...found.filter((f) => !sure.includes(f)).map(({ c }) => c),
            { section: "Search", title: `Search Stremio for “${query}”`, glyph: GLYPHS.search, verb: "Search", run: go(`#/search?search=${encodeURIComponent(query)}`) },
        ];
    };

    const draw = () => {
        items = collect();
        active = Math.min(active, Math.max(items.length - 1, 0));
        list.replaceChildren();
        let section = "";
        items.forEach((item, index) => {
            if (item.section !== section) {
                section = item.section;
                const header = el("li", "mg-palette-section", section);
                header.setAttribute("role", "presentation");
                list.append(header);
            }
            const row = el("li", "mg-palette-item");
            row.id = `mg-palette-item-${index}`;
            row.setAttribute("role", "option");
            row.setAttribute("aria-selected", String(index === active));
            if (item.poster !== undefined) {
                const img = el("img", "mg-palette-poster");
                img.alt = "";
                img.loading = "lazy";
                if (item.poster) img.src = item.poster;
                row.append(img);
            } else if (item.glyph) {
                const glyph = el("span", "mg-palette-glyph");
                glyph.append(icon(item.glyph));
                row.append(glyph);
            }
            const text = el("span", "mg-palette-text");
            text.append(el("span", "mg-palette-title", item.title));
            if (item.subtitle) text.append(el("span", "mg-palette-subtitle", item.subtitle));
            row.append(text);
            if (typeof item.state === "boolean") {
                const mark = el("span", "mg-palette-switch");
                mark.toggleAttribute("data-on", item.state);
                mark.setAttribute("role", "img");
                mark.setAttribute("aria-label", item.state ? "On" : "Off");
                row.append(mark);
            } else if (item.state) row.append(el("span", "mg-palette-state", item.state));
            list.append(row);
        });
        input.setAttribute("aria-activedescendant", `mg-palette-item-${active}`);
        chips.hidden = input.value !== "";
        showGhost();
    };

    const setActive = (index: number) => {
        if (items.length === 0) return;
        active = (index + items.length) % items.length;
        list.querySelectorAll('[role="option"]').forEach((row) => row.setAttribute("aria-selected", String(row.id === `mg-palette-item-${active}`)));
        input.setAttribute("aria-activedescendant", `mg-palette-item-${active}`);
        document.getElementById(`mg-palette-item-${active}`)?.scrollIntoView({ block: "nearest" });
        showGhost();
    };

    const choose = (index: number) => {
        const item = items[index];
        if (!item) return;
        if (item.stays) {
            item.run();
            const top = list.scrollTop;
            draw();
            list.scrollTop = top;
            return;
        }
        close();
        item.run();
    };

    const search = () => {
        clearTimeout(searchTimer);
        searchAbort?.abort();
        const query = input.value.trim();
        if (query.length < 2) return;
        searchTimer = window.setTimeout(async () => {
            const abort = (searchAbort = new AbortController());
            try {
                const [movies, series] = await Promise.all([searchType("movie", query, abort.signal), searchType("series", query, abort.signal)]);
                if (abort.signal.aborted) return;
                titles = [...movies, ...series].map((m) => ({
                    section: "Titles",
                    title: m.name,
                    subtitle: [m.type === "series" ? "Show" : "Movie", m.releaseInfo, m.imdbRating && `IMDb ${m.imdbRating}`].filter(Boolean).join(" · "),
                    poster: m.poster ?? "",
                    verb: "Open",
                    run: go(`#/detail/${m.type}/${encodeURIComponent(m.id)}`),
                }));
                draw();
            } catch (error) {
                if (!abort.signal.aborted) StremioEnhancedAPI.logger.warn(`Search failed: ${error}`);
            }
        }, SEARCH_DELAY_MS);
    };

    const fill = () => {
        const whole = completed();
        if (!whole) return false;
        input.value = whole.title;
        changed();
        return true;
    };
    const changed = () => {
        active = 0;
        titles = [];
        draw();
        list.scrollTop = 0;
        search();
    };
    input.addEventListener("input", changed);
    input.addEventListener("keydown", (event) => {
        const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
        if (event.key === "ArrowDown") setActive(active + 1);
        else if (event.key === "ArrowUp") setActive(active - 1);
        else if (event.key === "Enter" && !event.isComposing) choose(active);
        else if (event.key === "Escape") close();
        else if (event.key === "Tab") fill();
        else if (event.key === "ArrowRight" && atEnd && fill()) {
            // Taken.
        } else return event.stopPropagation(); // Letters are not the player's shortcuts.
        event.preventDefault();
        event.stopPropagation();
    });
    backdrop.addEventListener("mousedown", (event) => {
        if (event.target === backdrop) close();
    });

    dialog.append(field, chips, list, footer);
    backdrop.append(dialog);
    document.body.append(backdrop);
    const stopShimmer = mountShimmer(input, SUGGESTIONS);

    const close = () => {
        shut = null;
        clearTimeout(searchTimer);
        searchAbort?.abort();
        stopShimmer();
        backdrop.dataset.closing = "";
        setTimeout(() => backdrop.remove(), 160);
        if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
    shut = close;
    draw();
    input.focus();
    void refreshRecent().then(() => shut === close && input.value === "" && active === 0 && draw());
}

/** Both Command keys at once, or Cmd/Ctrl+K. */
export function mountPaletteKeys(): void {
    const held = new Set<string>();
    const flip = () => (shut ? closePalette() : openPalette());
    const busy = () => document.querySelector(".mg-intro") !== null;
    window.addEventListener(
        "keydown",
        (event) => {
            if (event.code === "MetaLeft" || event.code === "MetaRight") {
                held.add(event.code);
                if (held.size === 2 && !event.repeat && !busy()) flip();
                return;
            }
            if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k" && !busy()) {
                event.preventDefault();
                event.stopPropagation();
                flip();
            }
        },
        true,
    );
    window.addEventListener("keyup", (event) => void held.delete(event.code), true);
    window.addEventListener("blur", () => held.clear());
}

