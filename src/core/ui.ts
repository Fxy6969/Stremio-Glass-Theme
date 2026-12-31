/** Small element builders shared by the plugins' own UI. */
import { artOf, detailsOf, logoOf, playOf, setInLibrary, type Title } from "./titles";

const SVG_NS = "http://www.w3.org/2000/svg";

/** `d` is drawn as a line (or filled, when asked); what follows a "|" in it is always solid. */
export function icon(d: string, filled = false): SVGSVGElement {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", filled ? "currentColor" : "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const [line, solid] = d.split("|");
    for (const part of [line, solid]) {
        if (!part) continue;
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", part);
        if (part === solid) {
            path.setAttribute("fill", "currentColor");
            path.setAttribute("stroke", "none");
        }
        svg.append(path);
    }
    return svg;
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

export const GLYPHS = {
    plus: "M12 5v14M5 12h14",
    check: "M5 12.5l4.500 4.500L19 7.500",
    play: "|M7 5.600c0-1.300 1.400-2.100 2.500-1.400l9.600 6.300c1 .700 1 2.200 0 2.900l-9.600 6.400C8.400 20.500 7 19.700 7 18.400z",
    info: "M12 11v6M12 7.500v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
    close: "M6 6l12 12M18 6L6 18",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.500-3.500",
    account: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 18.500c1.500-2.500 3.500-3.500 6-3.500s4.500 1 6 3.500",
    scale: "M4 9V6.500A2.500 2.500 0 0 1 6.500 4H9M15 4h2.500A2.500 2.500 0 0 1 20 6.500V9M20 15v2.500a2.500 2.500 0 0 1-2.500 2.500H15M9 20H6.500A2.500 2.500 0 0 1 4 17.500V15",
    stats: "M5 19V11M12 19V5M19 19v-5",
    sources: "M4 7h16M4 12h16M4 17h9M17 15v5M14.500 17.500h5",
    more: "|M5.500 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM12 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM18.500 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600z",
    next: "M9 5l7 7-7 7",
    back: "M15 5l-7 7 7 7",
    updown: "M8 10l4-4 4 4M8 14l4 4 4-4",
    out: "M14 4h6v6M20 4l-9 9M18 14v5H5V6h5",
    library: "M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10z",
    discover: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.500 5.500-2 5-5 2 2-5z",
    calendar: "M4 6h16v14H4zM4 11h16M8 3v4M16 3v4",
    addons: "M4 4h7v7H4zM13 13h7v7h-7zM4 13h7v7H4zM16.500 4v7M13 7.500h7",
    settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
    home: "M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z",
    movies: "M4 5h16v14H4zM8 5v14M16 5v14M4 9.500h4M4 14.500h4M16 9.500h4M16 14.500h4",
    shows: "M4 7h16v11H4zM8 21h8M9 3.500l3 3.500 3-3.500",
    anime: "M12 3.500l2.500 5.700 6 .600-4.500 4.100 1.300 6.100L12 16.800 6.700 20l1.300-6.100-4.500-4.100 6-.600z",
    bar: "M4 5h16v14H4zM4 9.500h16",
    skip: "|M4.500 6.700c0-1.100 1.200-1.800 2.200-1.200l8.300 5.200c.900.600.900 1.900 0 2.500l-8.300 5.300c-1 .600-2.200-.100-2.200-1.200zM18 5.200h.700c.600 0 1 .400 1 1v11.600c0 .600-.400 1-1 1H18c-.600 0-1-.400-1-1V6.200c0-.600.400-1 1-1z",
    sound: "M16.300 9.200a4.400 4.400 0 0 1 0 5.600M18.900 6.800a8 8 0 0 1 0 10.400|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",
    mute: "M17 9.700l4.600 4.600M21.600 9.700L17 14.300|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",
    soft: "M16.300 9.200a4.400 4.400 0 0 1 0 5.600|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",
    pause: "|M7.200 4.500h1.900c.700 0 1.200.500 1.200 1.200v12.600c0 .700-.500 1.200-1.200 1.200H7.200c-.700 0-1.200-.500-1.200-1.200V5.700c0-.700.500-1.200 1.200-1.200zM14.900 4.500h1.900c.700 0 1.200.500 1.200 1.200v12.600c0 .700-.500 1.200-1.200 1.200h-1.900c-.700 0-1.200-.500-1.200-1.200V5.700c0-.700.500-1.200 1.200-1.200z",
    ahead: "M12 5a7.500 7.500 0 1 0 7.500 7.500|M11.700 2.100c0-.500.500-.700.900-.500l4 2.800c.400.300.400.800 0 1.100l-4 2.800c-.400.300-.900 0-.900-.500z",
    behind: "M12 5a7.500 7.500 0 1 1-7.500 7.500|M12.300 2.100c0-.500-.500-.700-.900-.500l-4 2.800c-.400.300-.400.800 0 1.100l4 2.800c.400.300.900 0 .900-.500z",
    picture: "M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9h.01",
    captions: "M6.500 4.500h11A3.500 3.500 0 0 1 21 8v6.500a3.500 3.500 0 0 1-3.500 3.500H12.500L9 21v-3H6.500A3.500 3.500 0 0 1 3 14.500V8a3.500 3.500 0 0 1 3.500-3.500zM7 10h3M13 10h4M7 13.500h5M15 13.500h2",
    episodes: "M4 7h16M4 12h10M4 17h7M17 13v6l4.500-3z",
    widgets: "|M6 3.500h3.200A2.300 2.300 0 0 1 11.500 5.800V9a2.300 2.300 0 0 1-2.300 2.300H6A2.300 2.300 0 0 1 3.700 9V5.800A2.300 2.300 0 0 1 6 3.500zM14.800 3.500H18a2.300 2.300 0 0 1 2.300 2.300V9a2.300 2.300 0 0 1-2.300 2.300h-3.200A2.300 2.300 0 0 1 12.500 9V5.800a2.300 2.300 0 0 1 2.300-2.300zM6 12.500h3.200a2.300 2.300 0 0 1 2.300 2.300V18a2.300 2.300 0 0 1-2.300 2.300H6A2.300 2.300 0 0 1 3.700 18v-3.200A2.300 2.300 0 0 1 6 12.500zM14.800 12.500H18a2.300 2.300 0 0 1 2.300 2.300V18a2.300 2.300 0 0 1-2.300 2.300h-3.200a2.300 2.300 0 0 1-2.300-2.300v-3.200a2.300 2.300 0 0 1 2.300-2.300z",
    eye: "M2.500 12C4.500 8 8 6 12 6s7.500 2 9.500 6c-2 4-5.500 6-9.500 6s-7.500-2-9.500-6zM12 9.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z",
    hide: "M2.500 12C4.500 8 8 6 12 6s7.500 2 9.500 6c-2 4-5.500 6-9.500 6s-7.500-2-9.500-6zM5 4l14 16",
    audio: "M4 10.500v3M8 7.500v9M12 4.500v15M16 8v8M20 10.500v3",
    speed: "M5.800 18.200a8.800 8.800 0 1 1 12.400 0M12 13l3.500-4.500",
    cast: "M7 17H5.500A2.500 2.500 0 0 1 3 14.500v-7A2.500 2.500 0 0 1 5.500 5h13A2.500 2.500 0 0 1 21 7.500v7a2.500 2.500 0 0 1-2.500 2.500H17|M11.300 14.800a.9.9 0 0 1 1.400 0l4 4.700c.500.600.100 1.500-.700 1.500H8c-.800 0-1.200-.900-.700-1.500z",
    pip: "M21 10.500v-3A2.500 2.500 0 0 0 18.500 5h-13A2.500 2.500 0 0 0 3 7.500v8A2.500 2.500 0 0 0 5.500 18H9.500|M14 12.500h5.500c.800 0 1.500.700 1.500 1.500v3.500c0 .800-.700 1.500-1.500 1.500H14c-.800 0-1.500-.700-1.500-1.500V14c0-.800.700-1.500 1.500-1.500z",
    keyboard: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M17.500 10h.01M8 14h8",
    grip: "|M9 4.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 4.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM9 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM9 16.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 16.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z",
    edit: "M4.500 19.500l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.500.500a2.100 2.100 0 0 1 0 3L9 18.500zM14 6.500l3.500 3.500",
    tv: "M5.500 4.500h13A2.500 2.500 0 0 1 21 7v7.500a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 14.500V7a2.500 2.500 0 0 1 2.500-2.500zM8.500 20.500h7",
    erase: "M8.500 5.500H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.500L3 12zM11.500 9.500l5 5M16.500 9.500l-5 5",
    down: "M6 9.500l6 6 6-6",
    snow: "M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2",
    party: "M4 20l4.500-11 6.500 6.500zM14 4v2M19 5l-1.500 1.500M20 10h-2M15 9.500c.500-1.500 1.500-2 3-2",
    sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400",
    moon: "|M20.300 14.300c.300-.100.600.200.500.500A9.300 9.300 0 1 1 9.200 3.200c.300-.100.600.200.500.500a8.600 8.600 0 0 0 10.600 10.600z",
} as const;

type Look = "primary" | "plain" | "round";

/** A blue or glass capsule with a label, or a round glass button whose label is only spoken. */
export function button(label: string, glyph: SVGElement | null, look: Look, onClick?: () => void): HTMLButtonElement {
    const node = el("button", `mg-button mg-${look}`);
    node.type = "button";
    if (glyph) node.append(glyph);
    if (look === "round") {
        node.setAttribute("aria-label", label);
        node.dataset.mgTip = label;
    } else node.append(el("span", "", label));
    if (onClick) node.addEventListener("click", onClick);
    return node;
}

export function picture(url: string | null | undefined, className: string, alt = ""): HTMLImageElement {
    const img = el("img", className);
    img.alt = alt;
    img.decoding = "async";
    img.draggable = false;
    img.addEventListener("error", () => img.remove());
    if (url) img.src = url;
    return img;
}

/** Metahub's copy of an artwork at card size. */
export const small = (url: string | null) => url?.replace("/background/medium/", "/background/small/") ?? null;

/** A title's logo, or its name until that has loaded or when it has none. */
export function logo(t: Title, tag: "h1" | "h2" | "span", className: string): HTMLElement {
    const node = el(tag, className, t.name);
    const img = picture(logoOf(t), "", t.name);
    img.addEventListener("load", () => node.replaceChildren(img), { once: true });
    return node;
}

/** A title's artwork, filling its box. */
export function artwork(t: Title, className: string, size: "card" | "full"): HTMLElement {
    const node = el("div", className);
    const url = artOf(t);
    node.append(picture(small(url), "mg-art"));
    // The card's picture is usually here already; the full one covers it when it comes.
    if (size === "full" && small(url) !== url) {
        const full = picture(url, "mg-art mg-late");
        full.addEventListener("load", () => (full.dataset.here = ""), { once: true });
        node.append(full);
    }
    return node;
}

/** "My List", ticked once the title is in the library. */
export function listButton(t: Title): HTMLButtonElement {
    let saved = Boolean(t.inLibrary);
    const node = button("My List", null, "plain", () => {
        saved = !saved;
        show();
        setInLibrary(t, saved).catch((error) => {
            saved = !saved;
            show();
            StremioEnhancedAPI.logger.warn(`Library change failed: ${error}`);
        });
    });
    const show = () => {
        node.querySelector("svg")?.remove();
        node.prepend(icon(saved ? GLYPHS.check : GLYPHS.plus));
        node.setAttribute("aria-pressed", String(saved));
    };
    show();
    return node;
}

/** Play, and either Details or My List. */
export function titleActions(t: Title, second: "details" | "list", leave: () => void = () => {}): HTMLDivElement {
    const go = (hash: string) => () => {
        leave();
        location.hash = hash;
    };
    const row = el("div", "mg-actions");
    row.append(button("Play", icon(GLYPHS.play, true), "primary", go(playOf(t))));
    if (second === "list") row.append(listButton(t));
    row.append(button("Details", icon(GLYPHS.info), "plain", go(detailsOf(t))));
    return row;
}
