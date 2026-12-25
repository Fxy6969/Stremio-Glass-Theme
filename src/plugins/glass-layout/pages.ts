/**
 * Home, Movies, Shows and Anime: a featured title in a card, then rows of wide
 * cards. They stand in for Stremio's own Home rows and show the same catalogs.
 */
import { preference } from "./preferences";
import { byClass, hasClass, watch, type Cleanup } from "../../core/dom";
import {
    artOf, bindTitle, boardRows, cinemeta, continueWatching, detailsOf, factsOf, loadBoard, myList, onState, playOf, whenReady, type Row, type Title,
} from "../../core/titles";
import { artwork, el, GLYPHS, icon, logo, titleActions } from "../../core/ui";
import { createGlow } from "./glow";
import { tabOf, type Tab } from "./route";

const SLIDES = 7;
const SLIDE_MS = 9000;
const PER_ROW = 24;
const calm = matchMedia("(prefers-reduced-motion: reduce)");


/* ---------- Cards and rows ---------- */

function card(t: Title, resume = false): HTMLAnchorElement {
    const node = el("a", "mg-card");
    node.href = resume ? playOf(t) : detailsOf(t);
    node.setAttribute("aria-label", [t.name, resume && t.left].filter(Boolean).join(", "));
    const art = artwork(t, "mg-card-art", "card");
    art.querySelector("img")?.setAttribute("loading", "lazy");
    const foot = el("div", "mg-card-foot");
    foot.append(logo(t, "span", "mg-card-logo"));
    if (resume) {
        if (t.left) foot.append(el("span", "mg-card-left", t.left));
        const track = el("span", "mg-progress");
        track.style.setProperty("--mg-progress", `${t.progress ?? 0}%`);
        foot.append(track);
    }
    art.append(foot);
    node.append(art);
    bindTitle(node, t);
    return node;
}

function rowOf(row: Row, resume = false): HTMLElement {
    const node = el("section", "mg-row");
    node.dataset.key = row.key;
    const heading = el("h2", "mg-row-title");
    if (row.href) {
        const link = el("a", "", row.name);
        link.href = row.href;
        link.append(icon(GLYPHS.next));
        heading.append(link);
    } else heading.textContent = row.name;
    const list = el("div", "mg-row-cards");
    list.append(...row.titles.slice(0, PER_ROW).map((t) => card(t, resume)));
    node.append(heading, list);
    return node;
}

/** Where a row will be, at its size, until its titles arrive. */
function placeholder(name: string): HTMLElement {
    const node = el("section", "mg-row mg-loading");
    node.append(el("h2", "mg-row-title", name));
    const list = el("div", "mg-row-cards");
    list.append(...Array.from({ length: 6 }, () => el("div", "mg-card")));
    node.append(list);
    return node;
}

/* ---------- The featured card ---------- */

interface Hero {
    node: HTMLElement;
    glow: HTMLElement;
    show(titles: Title[]): void;
    stop: Cleanup;
}

function createHero(): Hero {
    const node = el("section", "mg-hero mg-loading");
    node.setAttribute("aria-label", "Featured");
    const art = el("div", "mg-hero-art");
    const lead = el("div", "mg-hero-lead");
    const dots = el("div", "mg-dots");
    node.append(art, lead, dots);
    const glow = createGlow();
    let titles: Title[] = [];
    let current = -1;
    let touched = false;

    const go = (index: number) => {
        if (index === current || !titles[index]) return;
        current = index;
        const t = titles[index];
        const old = [...art.children];
        const next = artwork(t, "mg-hero-slide", "full");
        const arrive = () => {
            if (current !== index) return next.remove();
            next.dataset.on = "";
            next.addEventListener("animationend", () => old.forEach((n) => n.remove()), { once: true });
        };
        // Metahub's small picture can be another one than the full: come on with the full one.
        const image = [...next.querySelectorAll("img")].at(-1);
        image?.addEventListener("load", arrive, { once: true });
        image?.addEventListener("error", arrive, { once: true });
        art.append(next);
        const text = el("div", "mg-hero-text");
        text.append(logo(t, "h1", "mg-hero-logo"), el("p", "mg-hero-facts", factsOf(t)), el("p", "mg-hero-story", t.description ?? ""), titleActions(t, "details"));
        lead.replaceChildren(text);
        [...dots.children].forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === index)));
        if (preference("ambient")) glow.light(artOf(t));
    };

    // Moves on by itself until someone picks a title, and never while they point at it or have scrolled past.
    const timer = window.setInterval(() => {
        const box = node.getBoundingClientRect();
        if (!preference("rotateFeatured") || touched || calm.matches || document.hidden || !node.offsetParent || box.bottom < box.height / 2) return;
        if (location.hash.startsWith("#/detail") || location.hash.startsWith("#/settings") || node.matches(":hover, :focus-within")) return;
        go((current + 1) % titles.length);
    }, SLIDE_MS);

    return {
        node,
        glow: glow.node,
        show(next) {
            if (next.length === 0 || titles.length > 0) return;
            titles = next;
            node.classList.remove("mg-loading");
            dots.append(
                ...titles.map((t, i) => {
                    const dot = el("button", "mg-dot");
                    dot.type = "button";
                    dot.setAttribute("aria-label", t.name);
                    dot.addEventListener("click", () => {
                        touched = true;
                        go(i);
                    });
                    return dot;
                }),
            );
            go(0);
        },
        stop: () => clearInterval(timer),
    };
}

const withArt = (titles: Title[]) => titles.filter((t) => artOf(t) && t.description).slice(0, SLIDES);

/* ---------- Pages ---------- */

type Load = () => Promise<Row>;
const year = String(new Date().getFullYear());
const genres = (type: "movie" | "series", names: string[]): Array<[string, Load]> => names.map((g) => [g, () => cinemeta(type, "top", g, g)]);

/** Every row of a tab but Home, first one featured. Later ones load as they come near. */
const ROWS: Record<Exclude<Tab, "home">, Array<[string, Load]>> = {
    movies: [
        ["Trending", () => cinemeta("movie", "top", "Trending")],
        ["New", () => cinemeta("movie", "year", "New", year)],
        ["Featured", () => cinemeta("movie", "imdbRating", "Featured")],
        ...genres("movie", ["Action", "Comedy", "Drama", "Sci-Fi", "Thriller", "Animation", "Documentary"]),
    ],
    shows: [
        ["Trending", () => cinemeta("series", "top", "Trending")],
        ["New", () => cinemeta("series", "year", "New", year)],
        ["Featured", () => cinemeta("series", "imdbRating", "Featured")],
        ...genres("series", ["Drama", "Comedy", "Crime", "Sci-Fi", "Mystery", "Animation", "Documentary"]),
    ],
    anime: [
        ["Trending", () => cinemeta("series", "top", "Trending", "Anime")],
        ["Movies", () => cinemeta("movie", "top", "Movies", "Anime")],
        ["Featured", () => cinemeta("series", "imdbRating", "Featured", "Anime")],
    ],
};

const loaded = new Map<string, Promise<Row>>();
function once(key: string, load: Load): Promise<Row> {
    let row = loaded.get(key);
    if (!row) {
        row = load();
        loaded.set(key, row);
        row.catch(() => loaded.delete(key));
    }
    return row;
}

function catalogPage(tab: Exclude<Tab, "home">, hero: Hero, rows: HTMLElement): Cleanup {
    const pending = new Map<Element, () => void>();
    const near = new IntersectionObserver(
        (entries) =>
            entries.forEach(({ isIntersecting, target }) => {
                if (!isIntersecting) return;
                near.unobserve(target);
                pending.get(target)?.();
            }),
        { rootMargin: "600px" },
    );
    ROWS[tab].forEach(([name, load], index) => {
        const place = placeholder(name);
        rows.append(place);
        pending.set(place, async () => {
            try {
                const row = await once(`${tab}/${name}`, load);
                if (!place.isConnected) return;
                if (index === 0) hero.show(withArt(row.titles));
                if (row.titles.length === 0) place.remove();
                else place.replaceWith(rowOf(row));
            } catch (error) {
                place.remove();
                StremioEnhancedAPI.logger.warn(`${name} did not load: ${error}`);
            }
        });
        near.observe(place);
    });
    return () => near.disconnect();
}

function homePage(hero: Hero, rows: HTMLElement): Cleanup {
    const mine = el("div", "");
    const catalogs = el("div", "");
    catalogs.append(placeholder("Trending movies"), placeholder("Trending shows"));
    rows.append(mine, catalogs);
    let personal = "";
    let gone = false;

    const showMine = async () => {
        const watching = await continueWatching().catch(() => []);
        if (gone) return;
        const list = myList(PER_ROW);
        const next = JSON.stringify([watching.map((t) => [t.id, t.progress, t.left]), list.map((t) => t.id)]);
        if (next === personal) return;
        personal = next;
        mine.replaceChildren(
            ...(watching.length ? [rowOf({ key: "watching", name: "Continue watching", titles: watching }, true)] : []),
            ...(list.length ? [rowOf({ key: "list", name: "My list", href: "#/library", titles: list })] : []),
        );
    };
    const showCatalogs = async () => {
        const board = await boardRows().catch(() => null);
        if (gone || !board || board.rows.length === 0) return;
        // Only what is new: rebuilding a row would throw away how far it was scrolled.
        const known = new Map([...catalogs.children].map((n) => [(n as HTMLElement).dataset.key, n]));
        catalogs.replaceChildren(
            ...board.rows.map((row) => known.get(row.key) ?? rowOf(row)),
            ...(board.loading ? [placeholder("Loading")] : []),
        );
        const [movies, shows] = ["movie", "series"].map((type) => withArt(board.rows.find((r) => r.type === type)?.titles ?? []));
        if (movies.length && shows.length) hero.show(shows.flatMap((show, i) => (movies[i] ? [movies[i], show] : [show])).slice(0, SLIDES));
        else if (!board.loading) hero.show([...movies, ...shows]);
    };
    let frame = 0;
    const later = () => {
        frame ||= window.setTimeout(() => {
            frame = 0;
            void showMine();
            void showCatalogs();
        }, 120);
    };
    const stops = [
        whenReady(() => {
            void loadBoard();
            later();
        }),
        onState(["board", "ctx", "continue_watching_preview", "library_items"], later),
    ];
    return () => {
        gone = true;
        clearTimeout(frame);
        stops.forEach((stop) => stop());
    };
}

let refresh: () => void = () => {};
/** Show the tab the address asks for. */
export const updatePage = () => refresh();

export function mountPages(): Cleanup {
    return watch(byClass("board-content"), (board) => {
        if (!hasClass(board, "board-content")) return;
        const node = el("main", "mg-page");
        board.prepend(node);
        let shown: Tab | null = null;
        let stop: Cleanup = () => {};
        const show = () => {
            const tab = tabOf() ?? shown ?? "home";
            if (tab === shown) return;
            shown = tab;
            stop();
            const hero = createHero();
            const rows = el("div", "mg-rows");
            node.replaceChildren(hero.glow, hero.node, rows);
            board.scrollTop = 0;
            const leave = tab === "home" ? homePage(hero, rows) : catalogPage(tab, hero, rows);
            stop = () => {
                hero.stop();
                leave();
            };
        };
        refresh = show;
        show();
        return () => {
            stop();
            node.remove();
            if (refresh === show) refresh = () => {};
        };
    });
}
