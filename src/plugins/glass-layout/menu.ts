/**
 * A menu that grows out of the control that opened it.
 *
 * The Glass Engine draws the growth: the control's glass swells into a drop
 * that settles as the panel (`data-from` says where it starts). Without live
 * glass the theme fades the panel in and out instead.
 */
import { el, icon } from "../../core/ui";

export interface MenuItem {
    label: string;
    glyph?: string;
    /** Set for a choice: ticked or not. */
    checked?: boolean;
    run(): void;
}

const EDGE = 12;
/** The longest a menu may take to close, with live glass and without. */
const GROWN_BACK_MS = 1200;
const FADED_MS = 200;

let closeOpen: ((instant?: boolean) => void) | null = null;
export const closeMenu = (instant = false) => closeOpen?.(instant);

export function openMenu(trigger: HTMLElement, items: MenuItem[], heading?: string): void {
    closeMenu(true);
    const choice = items.some((i) => i.checked !== undefined);
    const menu = el("div", `mg-menu${choice ? " mg-choice" : ""}`);
    const face = el("div", "mg-menu-face");
    face.setAttribute("role", choice ? "listbox" : "menu");
    face.setAttribute("aria-label", heading ?? trigger.getAttribute("aria-label") ?? "Menu");
    if (heading) face.append(el("div", "mg-menu-heading", heading));
    const rows = items.map((item) => {
        const row = el("button", "mg-menu-item");
        row.type = "button";
        row.setAttribute("role", choice ? "option" : "menuitem");
        if (choice) row.setAttribute("aria-selected", String(Boolean(item.checked)));
        const mark = el("span", "mg-menu-mark");
        const glyph = choice ? (item.checked ? "M5 12.5l4.500 4.500L19 7.500" : null) : item.glyph;
        if (glyph) mark.append(icon(glyph));
        row.append(mark, el("span", "", item.label));
        row.addEventListener("click", () => {
            close();
            item.run();
        });
        return row;
    });
    face.append(...rows);
    const clip = el("div", "mg-menu-clip");
    clip.append(face);
    menu.append(clip);
    document.body.append(menu);

    // A list of choices opens with the current one over the control, a menu opens where the control was.
    const from = trigger.getBoundingClientRect();
    const size = { width: Math.max(menu.offsetWidth, from.width), height: menu.offsetHeight };
    const current = rows.find((_, i) => items[i].checked);
    const wanted = current ? from.top + from.height / 2 - current.offsetTop - current.offsetHeight / 2 : from.top;
    const left = Math.min(Math.max(from.right - size.width, EDGE), innerWidth - size.width - EDGE);
    const top = Math.max(EDGE, Math.min(wanted, innerHeight - size.height - EDGE));
    menu.style.width = `${size.width}px`;
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.dataset.from = [from.left - Math.round(left), from.top - Math.round(top), from.width, from.height].join(" ");
    menu.dataset.side = current ? "center" : "bottom";
    trigger.dataset.mgOpen = "";
    trigger.setAttribute("aria-expanded", "true");

    const key = (event: KeyboardEvent) => {
        const at = rows.indexOf(document.activeElement as HTMLButtonElement);
        if (event.key === "Escape" || event.key === "Tab") close();
        else if (event.key === "ArrowDown") rows[(at + 1) % rows.length]?.focus();
        else if (event.key === "ArrowUp") rows[(at + rows.length - 1) % rows.length]?.focus();
        else if (event.key === "Home") rows[0]?.focus();
        else if (event.key === "End") rows.at(-1)?.focus();
        else return event.stopPropagation(); // Enter and Space are the row's own; Stremio's shortcuts wait.
        event.preventDefault();
        event.stopPropagation();
    };
    const outside = (event: PointerEvent) => {
        if (event.target instanceof Node && menu.contains(event.target)) return;
        close();
        // The click that dismisses a menu does nothing else, or it would open the same menu again.
        const swallow = (e: Event) => {
            e.preventDefault();
            e.stopImmediatePropagation();
        };
        window.addEventListener("click", swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", swallow, true), 400);
    };
    const leave = () => close(true);
    window.addEventListener("keydown", key, true);
    window.addEventListener("pointerdown", outside, true);
    window.addEventListener("resize", leave);

    const close = (instant = false) => {
        closeOpen = null;
        window.removeEventListener("keydown", key, true);
        window.removeEventListener("pointerdown", outside, true);
        window.removeEventListener("resize", leave);
        trigger.setAttribute("aria-expanded", "false");
        if (trigger.isConnected && menu.contains(document.activeElement)) trigger.focus({ preventScroll: true });
        let timer = 0;
        const gone = () => {
            clearTimeout(timer);
            delete trigger.dataset.mgOpen;
            menu.remove();
        };
        if (instant) return gone();
        menu.dataset.closing = "";
        menu.addEventListener("mg-closed", gone, { once: true });
        timer = window.setTimeout(gone, "mgLive" in document.documentElement.dataset ? GROWN_BACK_MS : FADED_MS);
    };
    closeOpen = close;
    (current ?? rows[0])?.focus({ preventScroll: true });
}

/** A control that shows its choice and opens the rest. */
export function select(name: string, options: Array<{ value: string; label: string }>, value: string, changed: (value: string) => void): HTMLButtonElement {
    const node = el("button", "mg-button mg-select");
    node.type = "button";
    node.setAttribute("aria-haspopup", "listbox");
    let chosen = value;
    const text = el("span", "");
    const show = () => {
        const label = options.find((o) => o.value === chosen)?.label ?? "";
        text.textContent = label;
        node.setAttribute("aria-label", `${name}: ${label}`);
    };
    node.append(text, icon("M8 10l4-4 4 4M8 14l4 4 4-4"));
    node.addEventListener("click", () =>
        openMenu(
            node,
            options.map((o) => ({
                label: o.label,
                checked: o.value === chosen,
                run() {
                    chosen = o.value;
                    show();
                    changed(o.value);
                },
            })),
            name,
        ),
    );
    show();
    return node;
}
