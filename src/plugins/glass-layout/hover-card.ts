/**
 * Rest the pointer on a card and it says what the title is about. It grows out
 * of the card, stands over it and goes back when the pointer leaves. For a
 * mouse: a finger has Quick Look, and so has the keyboard.
 */
import { TITLE, bindTitle, detailsOf, factsOf, fullTitle, titleOf, type Title } from "../../core/titles";
import type { Cleanup } from "../../core/dom";
import { artwork, button, el, GLYPHS, icon, listButton, logo } from "../../core/ui";
import { playOf } from "../../core/titles";
import { ratings } from "./people";
import { isTv } from "./tv";
import { findTrailers } from "./trailer";

const REST_MS = 480;
const LEAVE_MS = 180;
const EDGE = 16;
/** Longer than the slip between two cards. */
const SLIP_MS = 90;

export function mountHoverCards(): Cleanup {
    const mouse = matchMedia("(hover: hover) and (pointer: fine)");
    let timer = 0;
    let slip = 0;
    let from: Element | null = null;
    let node: HTMLElement | null = null;

    const shut = (instant = false) => {
        clearTimeout(timer);
        clearTimeout(slip);
        from = null;
        const old = node;
        node = null;
        if (!old) return;
        if (instant) return old.remove();
        old.dataset.closing = "";
        setTimeout(() => old.remove(), LEAVE_MS);
    };

    const open = async (card: Element, t: Title) => {
        void findTrailers(t.type, t.id);
        const full = await fullTitle(t);
        if (from !== card || !card.isConnected || !card.matches(":hover") || document.querySelector(".mg-menu, .mg-peek, .mg-categories, .mg-palette")) return;
        const box = el("div", "mg-hover");
        const art = el("a", "mg-hover-art");
        art.href = detailsOf(full);
        art.setAttribute("aria-label", `${full.name}, details`);
        art.append(artwork(full, "mg-hover-picture", "card"), logo(full, "span", "mg-hover-logo"));
        const body = el("div", "mg-hover-body");
        const actions = el("div", "mg-actions");
        const go = (hash: string) => () => {
            shut(true);
            location.hash = hash;
        };
        actions.append(button(full.progress ? "Resume" : "Play", icon(GLYPHS.play, true), "primary", go(playOf(full))), listButton(full), button("Details", icon(GLYPHS.info), "round", go(detailsOf(full))));
        const facts = factsOf({ ...full, links: full.links?.filter((l) => l.category !== "imdb") });
        body.append(el("p", "mg-hover-facts", [facts, full.left].filter(Boolean).join(" · ")), ratings(full), el("p", "mg-hover-story", full.description ?? ""), actions);
        box.append(art, body);
        bindTitle(box, full);
        document.body.append(box);
        // Over the middle of its card, and always whole.
        const a = card.getBoundingClientRect();
        const [w, h] = [box.offsetWidth, box.offsetHeight];
        const x = Math.max(EDGE, Math.min(a.x + a.width / 2 - w / 2, innerWidth - w - EDGE));
        const y = Math.max(EDGE, Math.min(a.y + a.height / 2 - h / 2, innerHeight - h - EDGE));
        box.style.left = `${x}px`;
        box.style.top = `${y}px`;
        box.style.transformOrigin = `${a.x + a.width / 2 - x}px ${a.y + a.height / 2 - y}px`;
        box.style.setProperty("--mg-from-scale", String(Math.max(0.8, Math.min(a.width / w, 1))));
        node = box;
    };

    const over = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || !mouse.matches || event.buttons || isTv() || !(event.target instanceof Element)) return;
        if (node?.contains(event.target)) return clearTimeout(slip);
        const card = event.target.closest(TITLE);
        if (card && card === from) return clearTimeout(slip);
        if (node) {
            clearTimeout(slip);
            slip = window.setTimeout(shut, SLIP_MS);
            return;
        }
        clearTimeout(timer);
        from = null;
        if (!card || card.closest("[data-editing], .mg-palette")) return;
        const t = titleOf(card);
        if (!t) return;
        from = card;
        timer = window.setTimeout(() => void open(card, t), REST_MS);
    };
    const away = () => shut(true);
    const scrolled = (event: Event) => {
        if (node?.contains(event.target as Node)) return;
        if (node) shut();
        else clearTimeout(timer);
    };
    const key = (event: KeyboardEvent) => event.key === "Escape" && node && shut();
    const left = (event: PointerEvent) => !event.relatedTarget && shut();
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerout", left, { passive: true });
    document.addEventListener("scroll", scrolled, { capture: true, passive: true });
    document.addEventListener("wheel", scrolled, { passive: true });
    window.addEventListener("keydown", key);
    window.addEventListener("hashchange", away);
    window.addEventListener("blur", away);
    return () => {
        away();
        document.removeEventListener("pointerover", over);
        document.removeEventListener("pointerout", left);
        document.removeEventListener("scroll", scrolled, { capture: true });
        document.removeEventListener("wheel", scrolled);
        window.removeEventListener("keydown", key);
        window.removeEventListener("hashchange", away);
        window.removeEventListener("blur", away);
    };
}
