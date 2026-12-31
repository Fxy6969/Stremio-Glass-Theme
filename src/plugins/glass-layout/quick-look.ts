/** Quick Look: hold a card, or press Space on it, to see the title without leaving the page. */
import type { Cleanup } from "../../core/dom";
import { artOf, factsOf, TITLE, titleOf, type Title } from "../../core/titles";
import { el, titleActions } from "../../core/ui";

const HOLD_MS = 420;
const SLOP_PX = 8;

let close: ((instant?: boolean) => void) | null = null;

function open(t: Title, from: Element): void {
    close?.(true);
    const returnFocus = document.activeElement;
    const veil = el("div", "mg-peek-veil");
    const panel = el("div", "mg-peek");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", t.name);

    const art = el("img", "mg-peek-art");
    art.alt = "";
    art.addEventListener("error", () => art.remove());
    const url = artOf(t);
    if (url) art.src = url;
    const body = el("div", "mg-peek-body");
    body.append(el("h2", "mg-peek-title", t.name), el("p", "mg-peek-facts", factsOf(t)), el("p", "mg-peek-text", t.description ?? ""), titleActions(t, "list", () => close?.(true)));
    panel.append(art, body);
    veil.append(panel);
    document.body.append(veil);

    // It grows out of the poster and goes back to it.
    const start = from.getBoundingClientRect();
    const end = panel.getBoundingClientRect();
    panel.style.setProperty("--mg-from-x", `${start.x + start.width / 2 - end.x - end.width / 2}px`);
    panel.style.setProperty("--mg-from-y", `${start.y + start.height / 2 - end.y - end.height / 2}px`);
    panel.style.setProperty("--mg-from-scale", String(Math.min(start.width / end.width, 1)));
    veil.dataset.open = "";

    const key = (event: KeyboardEvent) => {
        if (event.key === "Escape" || (event.key === " " && !(event.target as Element).closest(".mg-peek button"))) close?.();
        else if (event.key === "Tab") {
            const stops = [...panel.querySelectorAll<HTMLElement>("button")];
            const at = stops.indexOf(document.activeElement as HTMLElement);
            stops[(at + (event.shiftKey ? stops.length - 1 : 1)) % stops.length]?.focus();
        } else return event.stopPropagation(); // Stremio's own shortcuts stay quiet meanwhile.
        event.preventDefault();
        event.stopPropagation();
    };
    window.addEventListener("keydown", key, true);
    veil.addEventListener("click", (event) => {
        if (event.target === veil) close?.();
    });
    panel.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });

    close = (instant = false) => {
        close = null;
        window.removeEventListener("keydown", key, true);
        if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
        if (instant) return veil.remove();
        delete veil.dataset.open;
        veil.dataset.closing = "";
        panel.addEventListener("animationend", () => veil.remove(), { once: true });
        // Reduced motion has no animation to wait for.
        if (panel.getAnimations().length === 0) veil.remove();
    };
}

export function mountQuickLook(): Cleanup {
    let timer = 0;
    let at = { x: 0, y: 0 };
    const cancel = () => clearTimeout(timer);

    const down = (event: PointerEvent) => {
        cancel();
        const item = event.button === 0 && event.target instanceof Element && !event.target.closest("button") ? event.target.closest(TITLE) : null;
        const t = item && titleOf(item);
        if (!item || !t) return;
        at = { x: event.clientX, y: event.clientY };
        timer = window.setTimeout(() => {
            // Letting go would otherwise click the poster, or the panel now under the pointer.
            const swallow = (e: Event) => {
                e.preventDefault();
                e.stopImmediatePropagation();
            };
            window.addEventListener("click", swallow, true);
            const done = () => {
                window.removeEventListener("pointerup", done, true);
                window.removeEventListener("pointercancel", done, true);
                setTimeout(() => window.removeEventListener("click", swallow, true));
            };
            window.addEventListener("pointerup", done, true);
            window.addEventListener("pointercancel", done, true);
            open(t, item);
        }, HOLD_MS);
    };
    const move = (event: PointerEvent) => {
        if (Math.hypot(event.clientX - at.x, event.clientY - at.y) > SLOP_PX) cancel();
    };
    const drag = (event: Event) => {
        // The poster is a link: its own drag would cancel the hold.
        if (event.target instanceof Element && event.target.closest(TITLE)) event.preventDefault();
    };
    const key = (event: KeyboardEvent) => {
        if (event.key !== " " || event.repeat || close || !(event.target instanceof Element)) return;
        const item = event.target.closest(TITLE);
        const t = item && titleOf(item);
        if (!item || !t) return;
        event.preventDefault();
        event.stopPropagation();
        open(t, item);
    };
    const leave = () => close?.(true);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointermove", move, { capture: true, passive: true });
    document.addEventListener("pointerup", cancel, true);
    document.addEventListener("pointercancel", cancel, true);
    document.addEventListener("dragstart", drag, true);
    window.addEventListener("keydown", key, true);
    window.addEventListener("hashchange", leave);
    return () => {
        cancel();
        leave();
        document.removeEventListener("pointerdown", down, true);
        document.removeEventListener("pointermove", move, { capture: true });
        document.removeEventListener("pointerup", cancel, true);
        document.removeEventListener("pointercancel", cancel, true);
        document.removeEventListener("dragstart", drag, true);
        window.removeEventListener("keydown", key, true);
        window.removeEventListener("hashchange", leave);
    };
}
