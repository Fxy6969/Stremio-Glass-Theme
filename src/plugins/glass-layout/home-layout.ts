/**
 * Home as its owner wants it, edited on Home itself.
 *
 * Every row has a grip beside its name. Dragging it lifts the row at once and
 * brings up the rest: small rows that all fit, a name to type over and a switch
 * to hide each. What is chosen is kept here, by the row's key; a row an add-on
 * brings later takes its usual place among them.
 */
import { byClass, type Cleanup } from "../../core/dom";
import { button, el, GLYPHS, icon } from "../../core/ui";
import { toggle } from "./switch";

export interface HomeRow {
    key: string;
    name: string;
    /** Nothing in it now: it shows only while editing. */
    empty: boolean;
    /** Changes when what is in the row does. */
    sign: string;
    build(): HTMLElement;
}

interface Saved {
    order: string[];
    hidden: string[];
    names: Record<string, string>;
}

const SAVED = "mg-home";
const DRAG = 6;
/** Editing leaves this much above the rows, px. */
const NEAR = 140;
/** A held row scrolls the page this close to an edge, px: faster the closer, up to PACE pixels a second. */
const EDGE = 96;
const PACE = 900;
/** The bar covers this much at the top, px. */
const BAR = 80;
const NAME_LENGTH = 40;

function read(): Saved {
    const strings = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []);
    try {
        const saved: Partial<Saved> = JSON.parse(localStorage.getItem(SAVED) ?? "{}") ?? {};
        const names = Object.entries(saved.names ?? {}).filter(([, name]) => typeof name === "string" && name);
        return { order: strings(saved.order), hidden: strings(saved.hidden), names: Object.fromEntries(names) };
    } catch {
        return { order: [], hidden: [], names: {} };
    }
}

/** The saved order, with a row it doesn't know after the one it usually follows. */
function sorted(rows: HomeRow[], order: string[]): HomeRow[] {
    const byKey = new Map(rows.map((row) => [row.key, row]));
    const keys = order.filter((key) => byKey.has(key));
    rows.forEach(({ key }, i) => {
        if (!keys.includes(key)) keys.splice(i === 0 ? 0 : keys.indexOf(rows[i - 1].key) + 1, 0, key);
    });
    return keys.map((key) => byKey.get(key)!);
}

let begin: (() => void) | null = null;
let wanted = false;

/** Edit Home, going there first if need be. */
export function editHome(): void {
    if (begin && document.documentElement.dataset.mgRoute === "board") return begin();
    wanted = true;
    location.hash = "#/";
    // The page may be there already, under a sheet.
    setTimeout(() => wanted && begin?.());
}

export function createHomeLayout(list: HTMLElement): { show(rows: HomeRow[], after: HTMLElement[]): void; stop: Cleanup } {
    let saved = read();
    let rows: HomeRow[] = [];
    let after: HTMLElement[] = [];
    let editing = false;
    let dragging = false;
    const drawn = new Map<string, { node: HTMLElement; sign: string }>();

    const keep = () => localStorage.setItem(SAVED, JSON.stringify(saved));
    const nameOf = (row: HomeRow) => saved.names[row.key] || row.name;
    const shown = () => sorted(rows, saved.order).filter((row) => editing || (!row.empty && !saved.hidden.includes(row.key)));
    const nodes = () => shown().map((row) => drawn.get(row.key)!.node);
    const scroller = () => list.closest<HTMLElement>(byClass("board-content"));

    const spoken = el("p", "mg-spoken");
    spoken.setAttribute("role", "status");
    const say = (key: string) => {
        const now = shown();
        const at = now.findIndex((row) => row.key === key);
        if (now[at]) spoken.textContent = `${nameOf(now[at])}, ${at + 1} of ${now.length}`;
    };

    // ---------- Drawing ----------
    const dress = (row: HomeRow, node: HTMLElement) => {
        const head = node.querySelector<HTMLElement>(".mg-row-head")!;
        const hidden = saved.hidden.includes(row.key);
        const name = node.querySelector(".mg-row-name");
        if (name) name.textContent = nameOf(row);
        head.querySelector(".mg-row-grip")?.setAttribute("aria-label", `Move ${nameOf(row)}`);
        node.toggleAttribute("data-hidden", editing && hidden);
        const cards = node.querySelector<HTMLElement>(".mg-row-cards");
        if (cards) cards.inert = editing;
        const tools = head.querySelector(".mg-row-tools");
        if (!editing) return tools?.remove();
        if (tools) return;
        const fresh = el("div", "mg-row-tools");
        const field = el("input", "mg-row-field");
        field.value = nameOf(row);
        field.placeholder = row.name;
        field.maxLength = NAME_LENGTH;
        field.setAttribute("aria-label", `Name of the row ${row.name}`);
        field.addEventListener("input", () => {
            const typed = field.value.trim();
            if (typed && typed !== row.name) saved.names[row.key] = typed;
            else delete saved.names[row.key];
            keep();
            dress(row, node);
        });
        field.addEventListener("blur", () => (field.value = nameOf(row)));
        // Stremio's shortcuts would take the letters.
        for (const type of ["keydown", "keyup", "keypress"] as const) {
            field.addEventListener(type, (event) => {
                event.stopPropagation();
                if (type === "keydown" && event.key === "Enter") field.blur();
            });
        }
        fresh.append(
            field,
            toggle(`Show ${row.name}`, !hidden, (on) => {
                saved.hidden = saved.hidden.filter((key) => key !== row.key);
                if (!on) saved.hidden.push(row.key);
                keep();
                dress(row, node);
            }),
        );
        head.append(fresh);
    };

    const make = (row: HomeRow): HTMLElement => {
        const node = row.build();
        const head = node.querySelector<HTMLElement>(".mg-row-head")!;
        const grip = el("button", "mg-row-grip");
        grip.type = "button";
        grip.append(icon(GLYPHS.grip));
        grip.addEventListener("click", () => start(grip));
        grip.addEventListener("keydown", (event) => {
            const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
            if (!by) return;
            event.preventDefault();
            event.stopPropagation();
            start(grip);
            step(row.key, by);
            grip.focus({ preventScroll: true });
            node.scrollIntoView({ block: "nearest" });
        });
        head.prepend(grip);
        head.addEventListener("pointerdown", (event) => {
            const target = event.target as Element;
            if (event.button !== 0 || target.closest("input, [role='switch']") || (!editing && !target.closest(".mg-row-grip"))) return;
            lift(row.key, node, grip, event);
        });
        return node;
    };

    const draw = () => {
        if (dragging) return; // Drawn when it is put down.
        const now = shown();
        for (const row of now) {
            const old = drawn.get(row.key);
            if (old?.sign !== row.sign) {
                const node = make(row);
                old?.node.replaceWith(node);
                drawn.set(row.key, { node, sign: row.sign });
            }
            dress(row, drawn.get(row.key)!.node);
        }
        // Only what is out of place is moved: moving a row throws away how far it was scrolled.
        const want: Element[] = [...now.map((row) => drawn.get(row.key)!.node), ...(editing ? [] : [...after, edit]), spoken];
        for (const node of [...list.children]) if (!want.includes(node)) node.remove();
        want.forEach((node, i) => {
            if (list.children[i] !== node) list.insertBefore(node, list.children[i] ?? null);
        });
    };

    /** Change the order and let every row glide from where it was. */
    const glide = (change: () => void) => {
        const before = new Map(nodes().map((node) => [node, node.getBoundingClientRect().top]));
        change();
        draw();
        const all = nodes();
        for (const node of all) {
            node.dataset.still = "";
            node.style.removeProperty("--mg-shift");
        }
        const by = all.map((node) => (before.get(node) ?? node.getBoundingClientRect().top) - node.getBoundingClientRect().top);
        all.forEach((node, i) => node.style.setProperty("--mg-shift", `${by[i]}px`));
        void list.offsetHeight; // Start from there.
        for (const node of all) {
            delete node.dataset.still;
            node.style.removeProperty("--mg-shift");
        }
    };
    const reorder = (key: string, to: number) => {
        const keys = shown().map((row) => row.key).filter((one) => one !== key);
        keys.splice(to, 0, key);
        saved.order = keys;
        keep();
    };
    const step = (key: string, by: number) => {
        const at = shown().findIndex((row) => row.key === key);
        const to = Math.min(Math.max(at + by, 0), rows.length - 1);
        if (to !== at) glide(() => reorder(key, to));
        say(key);
    };

    // ---------- Dragging ----------
    const lift = (key: string, row: HTMLElement, grip: HTMLElement, down: PointerEvent) => {
        let y = down.clientY;
        let frame = 0;
        let to = 0;
        let follow = () => {};
        const begun = () => {
            start(grip);
            const board = scroller();
            const all = nodes();
            const from = all.indexOf(row);
            const scrolled = board?.scrollTop ?? 0;
            const startY = down.clientY;
            const middles = all.map((node) => node.offsetTop + node.offsetHeight / 2);
            const room = all.length > 1 ? Math.abs(all[from ? from - 1 : 1].offsetTop - row.offsetTop) : 0;
            to = from;
            dragging = true;
            row.dataset.dragging = "";
            let top = scrolled; // scrollTop itself rounds, and a slow scroll would never start.
            let last = performance.now();
            follow = () => {
                const now = performance.now();
                const near = (gap: number) => Math.min(Math.max(1 - gap / EDGE, 0), 1);
                // Not until it is moved that way: a row may well be picked up at the edge.
                const pull = y > startY ? near(innerHeight - y) : -near(y - BAR);
                if (board && pull) {
                    const end = board.scrollHeight - board.clientHeight;
                    top = Math.min(Math.max(top + (pull * PACE * Math.min(now - last, 50)) / 1000, 0), end);
                    board.scrollTop = top;
                }
                last = now;
                const by = y - startY + top - scrolled;
                const middle = middles[from] + by;
                to = middles.filter((m, i) => i !== from && m < middle).length;
                row.style.setProperty("--mg-shift", `${by}px`);
                all.forEach((node, i) => {
                    if (i === from) return;
                    const away = i > from && i <= to ? -room : i < from && i >= to ? room : 0;
                    node.style.setProperty("--mg-shift", `${away}px`);
                });
                frame = requestAnimationFrame(follow);
            };
            frame = requestAnimationFrame(follow);
        };
        const move = (event: PointerEvent) => {
            y = event.clientY;
            if (!dragging && Math.abs(y - down.clientY) >= DRAG) begun();
        };
        const up = () => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerup", up);
            window.removeEventListener("pointercancel", up);
            if (!dragging) return;
            cancelAnimationFrame(frame);
            dragging = false;
            delete row.dataset.dragging; // Before it glides home, which a held row does not.
            glide(() => reorder(key, to));
            say(key);
        };
        down.preventDefault();
        grip.focus({ preventScroll: true });
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
    };

    // ---------- Editing ----------
    const tray = el("div", "mg-tray mg-home-tray");
    tray.dataset.mgGlass = "panel";
    const face = el("div", "mg-tray-face");
    face.append(
        el("span", "", "Drag rows into place, or type a new name"),
        button("Reset", null, "plain", () => {
            glide(() => {
                saved = { order: [], hidden: [], names: {} };
                localStorage.removeItem(SAVED);
                for (const { node } of drawn.values()) node.querySelector(".mg-row-tools")?.remove();
            });
        }),
        button("Done", null, "primary", () => finish()),
    );
    tray.append(face);

    const escape = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || document.querySelector(".mg-menu, .mg-palette, .mg-intro")) return;
        event.preventDefault();
        event.stopPropagation();
        finish();
    };
    const left = () => finish();

    /** `anchor` stays where it is on screen while the rows around it shrink. */
    const start = (anchor?: HTMLElement) => {
        wanted = false;
        if (editing) return;
        const top = anchor?.getBoundingClientRect().top;
        editing = true;
        list.dataset.editing = "";
        draw();
        document.body.append(tray);
        window.addEventListener("keydown", escape, true);
        window.addEventListener("hashchange", left);
        const board = scroller();
        if (!board) return;
        if (anchor && top !== undefined) board.scrollTop += anchor.getBoundingClientRect().top - top;
        else board.scrollTop += list.getBoundingClientRect().top - NEAR;
    };
    const finish = () => {
        if (!editing) return;
        editing = false;
        delete list.dataset.editing;
        tray.remove();
        window.removeEventListener("keydown", escape, true);
        window.removeEventListener("hashchange", left);
        draw();
    };
    const edit = button("Edit Home", icon(GLYPHS.edit), "plain", () => start());
    edit.classList.add("mg-home-edit");
    const open = () => start();
    begin = open;

    return {
        show(next, loading) {
            rows = next;
            after = loading;
            draw();
            if (wanted && rows.length) start();
        },
        stop() {
            finish();
            if (begin === open) begin = null;
        },
    };
}
