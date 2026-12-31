/**
 * What the introduction shows on its way to the command bar: a small copy of
 * each thing the app can do, which does it when you do.
 */
import { artOf, factsOf, type Title } from "../../core/titles";
import { button, el, GLYPHS, icon, logo, picture } from "../../core/ui";
import { art, bit, choicePreview, track } from "./previews";
import { PREFERENCES, preference, setPreference } from "./preferences";

export interface Step {
    /** `*These*` words are in italics. */
    words: string;
    hint: string;
    /** Said once it is done. A step without it waits for Next. */
    praise?: string;
    build: (titles: Title[], done: () => void) => { node: HTMLElement; key?: (event: KeyboardEvent) => boolean };
}

const HOLD_MS = 420;
const DRAG_PX = 4;
const MOVES = 3;

/** A key to press, on screen. */
export function cap(sign: string, name: string, where: string, code: string): HTMLElement {
    const node = el("div", "mg-intro-key");
    node.dataset.code = code;
    const face = el("div", "mg-intro-cap");
    face.append(el("b", "", sign));
    if (name) face.append(el("span", "", name));
    node.append(face);
    if (where) node.append(el("small", "", where));
    return node;
}

// ---------- Home, in your order ----------
function rows(titles: Title[], done: () => void) {
    const node = el("div", "mg-intro-rows");
    const names = ["Continue watching", "Trending movies", "Trending shows"];
    const all = () => [...node.children] as HTMLElement[];
    const shift = (row: HTMLElement, by: number) => row.style.setProperty("--mg-shift", `${by}px`);
    /** Put `row` at `to`; every row then glides from where it was. */
    const place = (row: HTMLElement, to: number) => {
        const from = new Map(all().map((one) => [one, one.getBoundingClientRect().top]));
        const changed = all().indexOf(row) !== to;
        const others = all().filter((one) => one !== row);
        node.dataset.still = "";
        others.splice(to, 0, row);
        // Moving the focused one itself would drop its focus.
        others.slice(0, to).forEach((one) => row.before(one));
        others.slice(to + 1).reverse().forEach((one) => row.after(one));
        all().forEach((one) => shift(one, 0));
        all().forEach((one) => shift(one, (from.get(one) ?? 0) - one.getBoundingClientRect().top));
        void node.offsetHeight;
        delete node.dataset.still;
        all().forEach((one) => shift(one, 0));
        if (changed) done();
    };
    names.forEach((name, n) => {
        const row = el("div", "mg-intro-row");
        const grip = el("button", "mg-intro-grip");
        grip.type = "button";
        grip.setAttribute("aria-label", `Move ${name}: up or down arrow`);
        grip.append(icon(GLYPHS.grip));
        const cards = el("div", "mg-intro-row-cards");
        cards.setAttribute("aria-hidden", "true");
        for (let i = 0; i < 6; i++) cards.append(art(titles[(n * 6 + i) % (titles.length || 1)]));
        row.append(grip, el("span", "", name), cards);
        row.addEventListener("pointerdown", (down) => {
            if (down.button !== 0) return;
            down.preventDefault();
            const from = all().indexOf(row);
            const room = all()[1].offsetTop - all()[0].offsetTop;
            let to = from;
            const move = (event: PointerEvent) => {
                const by = event.clientY - down.clientY;
                if (!("held" in row.dataset) && Math.abs(by) < DRAG_PX) return;
                row.dataset.held = node.dataset.touched = "";
                to = Math.min(Math.max(from + Math.round(by / room), 0), names.length - 1);
                shift(row, by);
                all().forEach((one, i) => {
                    if (one !== row) shift(one, i > from && i <= to ? -room : i < from && i >= to ? room : 0);
                });
            };
            const up = () => {
                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", up);
                window.removeEventListener("pointercancel", up);
                if (!("held" in row.dataset)) return;
                delete row.dataset.held;
                place(row, to);
            };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
            window.addEventListener("pointercancel", up);
        });
        node.append(row);
    });
    const key = (event: KeyboardEvent) => {
        const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
        if (!by) return false;
        const row = document.activeElement?.closest<HTMLElement>(".mg-intro-row") ?? all()[0];
        const to = all().indexOf(row) + by;
        node.dataset.touched = "";
        if (to >= 0 && to < names.length) place(row, to);
        return true;
    };
    return { node, key };
}

// ---------- Quick Look ----------
function hold(titles: Title[], done: () => void) {
    const t = titles.find((one) => one.description) ?? titles[0];
    const node = el("div", "mg-intro-hold");
    const card = el("button", "mg-intro-card");
    card.type = "button";
    card.setAttribute("aria-label", `Look closer at ${t?.name ?? "this title"}`);
    const face = art(t);
    if (t) face.append(logo(t, "span", "mg-intro-logo"));
    card.append(face);
    const peek = el("div", "mg-intro-peek");
    peek.setAttribute("aria-hidden", "true");
    const about = el("div", "mg-intro-peek-body");
    about.append(el("b", "", t?.name ?? ""), el("span", "", t ? factsOf(t) : ""), el("p", "", t?.description ?? ""));
    peek.append(picture(t && artOf(t), ""), about);
    node.append(card, peek);

    let timer = 0;
    const open = () => {
        if ("open" in node.dataset) return;
        node.dataset.open = "";
        done();
    };
    const letGo = () => {
        clearTimeout(timer);
        delete card.dataset.held;
    };
    card.addEventListener("pointerdown", () => {
        card.dataset.held = "";
        timer = window.setTimeout(open, HOLD_MS);
    });
    for (const type of ["pointerup", "pointerleave", "pointercancel"]) card.addEventListener(type, letGo);
    // From a keyboard or a screen reader; a short click is not a hold.
    card.addEventListener("click", (event) => event.detail === 0 && open());
    const key = (event: KeyboardEvent) => {
        if (event.key !== " " || document.activeElement?.closest(".mg-intro-foot")) return false;
        open();
        return true;
    };
    return { node, key };
}

// ---------- Light or dark, and where the bar is ----------
function looks() {
    const node = el("div", "mg-intro-looks");
    for (const p of PREFERENCES) {
        if (p.key !== "appearance" && p.key !== "barPosition") continue;
        node.append(choicePreview(p, preference(p.key), (value) => setPreference(p.key, value as never)));
    }
    return { node };
}

// ---------- The player ----------
function film(titles: Title[], done: () => void) {
    const now = new Date();
    const time = (at: number) => new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    const node = el("div", "mg-intro-film");
    const over = el("div", "mg-intro-widgets");
    over.setAttribute("aria-hidden", "true");
    const widget = (label: string, big: string, small: string) => bit("mg-intro-widget", bit("", label), bit("mg-mode-big", big), bit("", small));
    over.append(
        widget(now.toLocaleDateString(undefined, { weekday: "long" }), String(now.getDate()), time(now.getTime())),
        bit("mg-intro-widget mg-intro-controls", icon(GLYPHS.behind), icon(GLYPHS.pause), icon(GLYPHS.ahead)),
        widget("Up next", "E2", "Season 1"),
    );
    const line = track();
    line.dataset.skip = "auto";
    line.setAttribute("aria-hidden", "true");
    const skip = button("Skip intro", icon(GLYPHS.skip), "plain", () => {
        if ("open" in node.dataset) return;
        node.dataset.open = "";
        done();
    });
    node.append(art(titles[3] ?? titles[0]), over, line, skip);
    return { node };
}

// ---------- TV Mode ----------
function tv(titles: Title[], done: () => void) {
    const ACROSS = 3;
    const node = el("div", "mg-intro-tv");
    const set = el("div", "mg-intro-set");
    set.setAttribute("aria-hidden", "true");
    for (let i = 0; i < ACROSS * 2; i++) set.append(art(titles[(i + 6) % (titles.length || 1)]));
    const pad = el("div", "mg-intro-pad");
    const caps = ([["↑", "ArrowUp"], ["←", "ArrowLeft"], ["↓", "ArrowDown"], ["→", "ArrowRight"]] as const).map(([sign, code]) => {
        const node = cap(sign, "", "", code);
        node.addEventListener("click", () => go(code)); // For who has no keyboard at hand.
        return node;
    });
    pad.append(...caps);
    node.append(set, pad);

    let at = 0;
    let moves = 0;
    const show = () => [...set.children].forEach((one, i) => one.toggleAttribute("data-at", i === at));
    const go = (key: string) => {
        const column = at % ACROSS;
        const to = { ArrowLeft: column ? at - 1 : at, ArrowRight: column < ACROSS - 1 ? at + 1 : at, ArrowUp: at - ACROSS, ArrowDown: at + ACROSS }[key];
        if (to === undefined) return false;
        if (to !== at && to >= 0 && to < set.children.length) {
            at = to;
            show();
            if (++moves === MOVES) done();
        }
        return true;
    };
    show();
    return { node, key: (event: KeyboardEvent) => go(event.key) };
}

export const STEPS: Step[] = [
    { words: "Put Home in your *order*", praise: "Just like *that*", hint: "Drag a row. On Home, the dots show when you point at one.", build: rows },
    { words: "Hold a card for a *closer* *look*", praise: "No need to *leave* *the* *page*", hint: "Or press Space on it.", build: hold },
    { words: "Make it *yours*", hint: "Go on, pick. The app changes right away, and Settings has the rest.", build: looks },
    { words: "Never sit through an *intro*", praise: "Straight to the *good* *part*", hint: "In the player, drag the clock and the other widgets wherever you want them.", build: film },
    { words: "Lean back with *TV* *Mode*", praise: "Made for the *sofa*", hint: "Move with the arrow keys. TV Mode is in the account menu.", build: tv },
];
