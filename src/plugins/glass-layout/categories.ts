/** The categories of Movies and Shows: a list over the whole window, for the mouse and the arrows. */
import { button, el, GLYPHS, icon } from "../../core/ui";

const LEAVE_MS = 200;

export function openCategories(names: string[], now: string, pick: (name: string) => void): void {
    const returnFocus = document.activeElement;
    const veil = el("div", "mg-categories");
    veil.setAttribute("role", "dialog");
    veil.setAttribute("aria-modal", "true");
    veil.setAttribute("aria-label", "Categories");
    const list = el("div", "mg-categories-list");
    const rows = ["", ...names].map((name) => {
        const row = el("button", "mg-category", name || "All categories");
        row.type = "button";
        if (name === now) {
            row.setAttribute("aria-current", "true");
            row.append(icon(GLYPHS.check));
        }
        row.addEventListener("click", () => {
            close();
            if (name !== now) pick(name);
        });
        return row;
    });
    list.append(...rows);
    const shut = button("Close", icon(GLYPHS.close), "round", () => close());
    veil.append(list, shut);
    veil.addEventListener("click", (event) => event.target === veil && close());

    const stops = [...rows, shut];
    const key = (event: KeyboardEvent) => {
        const at = stops.indexOf(document.activeElement as HTMLButtonElement);
        const to = (index: number) => stops[(index + stops.length) % stops.length].focus();
        if (event.key === "Escape") close();
        else if (event.key === "ArrowDown" || (event.key === "Tab" && !event.shiftKey)) to(at + 1);
        else if (event.key === "ArrowUp" || event.key === "Tab") to(at < 0 ? -1 : at - 1);
        else return event.stopPropagation(); // Enter and Space are the row's own; Stremio's shortcuts wait.
        event.preventDefault();
        event.stopPropagation();
    };
    window.addEventListener("keydown", key, true);
    document.body.append(veil);
    (rows.find((row) => row.hasAttribute("aria-current")) ?? rows[0]).focus();

    const close = () => {
        window.removeEventListener("keydown", key, true);
        veil.dataset.closing = "";
        setTimeout(() => veil.remove(), LEAVE_MS);
        if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
}
