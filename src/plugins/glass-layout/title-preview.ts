/**
 * "Open titles as", shown rather than told: two small windows with what is on
 * Home, opening a title over and over the way each choice does. Press one to pick it.
 */
import { artOf, boardRows, type Title } from "../../core/titles";
import { artwork, el, GLYPHS, icon, logo } from "../../core/ui";
import type { Values } from "./preferences";

type View = Values["titleView"];

const HOME_MS = 1400;
const OPEN_MS = 3200;
const CARDS = 4;

function screen(view: View, titles: Title[]): HTMLElement {
    const node = el("div", "mg-mode-screen");
    node.setAttribute("aria-hidden", "true");
    const [shown, ...rest] = titles;
    const home = el("div", "mg-mode-home");
    const cards = el("div", "mg-mode-cards");
    for (let i = 0; i < CARDS; i++) {
        const card = rest[i];
        cards.append(card ? artwork(card, "mg-mode-art", "card") : el("div", "mg-mode-art"));
    }
    const featured = rest[CARDS] ?? shown;
    home.append(featured ? artwork(featured, "mg-mode-art mg-mode-hero", "card") : el("div", "mg-mode-art mg-mode-hero"), cards);

    const title = el("div", "mg-mode-title");
    title.dataset.view = view;
    const art = shown ? artwork(shown, "mg-mode-art", "card") : el("div", "mg-mode-art");
    if (shown) art.append(logo(shown, "span", "mg-mode-logo"));
    title.append(art, el("i", "mg-mode-play"), el("i", "mg-mode-line"), el("i", "mg-mode-line"));
    node.append(home, title);
    return node;
}

export function titlePreview(name: string, options: ReadonlyArray<{ value: string; label: string }>, now: View, changed: (view: View) => void): HTMLElement {
    const node = el("div", "mg-modes");
    node.setAttribute("role", "radiogroup");
    node.setAttribute("aria-label", name);

    const modes = options.map(({ value, label }) => {
        const mode = el("button", "mg-mode");
        mode.type = "button";
        mode.setAttribute("role", "radio");
        const words = el("span", "mg-mode-name");
        words.append(icon(GLYPHS.check), label);
        mode.append(screen(value as View, []), words);
        mode.addEventListener("click", () => pick(value as View));
        return { value: value as View, mode };
    });
    const pick = (view: View, tell = true) => {
        for (const { value, mode } of modes) {
            mode.setAttribute("aria-checked", String(value === view));
            mode.tabIndex = value === view ? 0 : -1;
        }
        if (tell) changed(view);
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

    void boardRows().then(({ rows }) => {
        const titles = (rows[0]?.titles ?? []).filter(artOf);
        if (titles.length) for (const { value, mode } of modes) mode.querySelector(".mg-mode-screen")?.replaceWith(screen(value, titles));
    });

    // Both open and close together, to compare them, and only while they are on screen.
    let timer = 0;
    const turn = (open: boolean) => {
        node.toggleAttribute("data-open", open);
        timer = window.setTimeout(() => turn(!open), open ? OPEN_MS : HOME_MS);
    };
    new IntersectionObserver(([seen]) => {
        clearTimeout(timer);
        if (!seen?.isIntersecting || matchMedia("(prefers-reduced-motion: reduce)").matches) node.dataset.open = "";
        else turn(false);
    }).observe(node);
    return node;
}
