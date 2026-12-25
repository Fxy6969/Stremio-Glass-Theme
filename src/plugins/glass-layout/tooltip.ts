/**
 * One tooltip for the whole app. Going from control to control it does not
 * blink out and in: it slides along and its words roll over to the next ones.
 */
import { el } from "../../core/ui";
import type { Cleanup } from "../../core/dom";

const FIRST_MS = 350;
const LINGER_MS = 120;
const GAP = 10;
const EDGE = 8;
const TIPPED = "[data-mg-tip]";

type Side = "above" | "below" | "right";

/** A control says where its tip goes with data-mg-side on itself or a parent. */
const sideOf = (target: Element) => (target.closest<HTMLElement>("[data-mg-side]")?.dataset.mgSide as Side | undefined) ?? "below";

export function mountTooltips(): Cleanup {
    const tip = el("div", "mg-tip");
    tip.setAttribute("aria-hidden", "true"); // The control's own name says the same.
    let target: HTMLElement | null = null;
    let text: HTMLElement | null = null;
    let timer = 0;
    let spot = { x: 0, y: 0 };

    const show = (next: HTMLElement) => {
        clearTimeout(timer);
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const moving = tip.hasAttribute("data-on");
        const words = el("span", "mg-tip-text", next.dataset.mgTip);
        if (next.dataset.mgKeys) words.append(el("kbd", "", next.dataset.mgKeys));
        if (!tip.isConnected) document.body.append(tip);
        tip.append(words);

        const box = next.getBoundingClientRect();
        const { offsetWidth: width, offsetHeight: height } = words;
        const side = sideOf(next);
        const x = side === "right" ? box.right + GAP : box.left + box.width / 2 - width / 2;
        const y = side === "right" ? box.top + box.height / 2 - height / 2 : side === "above" ? box.top - GAP - height : box.bottom + GAP;
        const to = { x: Math.round(Math.max(EDGE, Math.min(x, innerWidth - width - EDGE))), y: Math.round(Math.max(EDGE, Math.min(y, innerHeight - height - EDGE))) };
        // The first one appears in place; after that it travels.
        tip.toggleAttribute("data-moving", moving && !still);
        tip.style.width = `${width}px`;
        tip.style.height = `${height}px`;
        tip.style.transform = `translate(${to.x}px, ${to.y}px)`;
        tip.dataset.on = "";

        const old = text;
        if (moving && !still && old) {
            const down = side === "right" ? to.y >= spot.y : to.x >= spot.x;
            const roll = { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "both" as const };
            const from = down ? 100 : -100;
            words.animate([{ transform: `translateY(${from}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], roll);
            old.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${-from}%)`, opacity: 0 }], roll).finished.then(
                () => old.remove(),
                () => old.remove(),
            );
        } else old?.remove();
        text = words;
        spot = to;
        target = next;
    };

    const hide = () => {
        clearTimeout(timer);
        target = null;
        delete tip.dataset.on;
    };

    const over = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        const next = event.target instanceof Element ? event.target.closest<HTMLElement>(TIPPED) : null;
        if (next === target) return clearTimeout(timer);
        clearTimeout(timer);
        if (!next) {
            if (target) timer = window.setTimeout(hide, LINGER_MS);
            else timer = 0;
        } else if (target) show(next);
        else timer = window.setTimeout(() => next.isConnected && show(next), FIRST_MS);
    };
    const focus = (event: FocusEvent) => {
        const next = event.target instanceof Element ? event.target.closest<HTMLElement>(TIPPED) : null;
        if (next?.matches(":focus-visible")) show(next);
    };
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("focusin", focus);
    window.addEventListener("focusout", hide);
    window.addEventListener("pointerdown", hide, { capture: true, passive: true });
    window.addEventListener("hashchange", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
        window.removeEventListener("pointerover", over);
        window.removeEventListener("focusin", focus);
        window.removeEventListener("focusout", hide);
        window.removeEventListener("pointerdown", hide, true);
        window.removeEventListener("hashchange", hide);
        document.documentElement.removeEventListener("pointerleave", hide);
        hide();
        tip.remove();
    };
}
