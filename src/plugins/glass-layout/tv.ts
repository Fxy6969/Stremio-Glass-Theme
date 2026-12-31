/**
 * TV Mode: the app from across the room, with four arrows, Enter and Escape.
 *
 * It fills the screen, everything is larger (tv.css), and the arrows move the
 * focus: up and down from line to line, left and right along one, and along the
 * tabs the page changes at once. What is focused is real DOM focus, so Enter,
 * screen readers and everything else that follows focus just work.
 */
import { byClass } from "../../core/dom";
import { routeOf } from "./route";

interface Bridge {
    postMessage(message: string): void;
}

const root = document.documentElement;
const host = window as unknown as { chrome?: { webview?: Bridge }; ipc?: Bridge };
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const GLIDE_MS = 260;
/** Stremio's own message for calling a method of the shell. */
const INVOKE = 6;

const FOCUSABLE =
    'a[href], button:not(:disabled), input, textarea, [role="switch"], [role="radio"], [role="option"], [tabindex]:not([tabindex="-1"])';
/** For the mouse, or said twice. */
const SKIPPED = '.mg-name, .mg-dot, .mg-row-grip, .mg-row-title *, .mg-home-edit, .mg-sheet-close, [inert] *, [aria-hidden="true"] *';
/** These read the arrows themselves. */
const OWN_KEYS =
    ".mg-menu:not([data-closing]), .mg-palette-backdrop:not([data-closing]), .mg-intro, .mg-categories:not([data-closing]), .mg-peek-veil, .mg-rows[data-editing]";

type Way = "up" | "down" | "left" | "right";
const WAYS: Record<string, Way> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

let on = false;
const listeners = new Set<() => void>();
export const isTv = () => on;
export const onTv = (changed: () => void) => void listeners.add(changed);

function fullScreen(full: boolean): void {
    const bridge = host.chrome?.webview ?? host.ipc;
    if (bridge) bridge.postMessage(JSON.stringify({ id: 0, type: INVOKE, args: ["win-set-visibility", { fullscreen: full }] }));
    else if (full) root.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) void document.exitFullscreen();
}

export function setTv(next: boolean): void {
    if (next === on) return;
    on = next;
    root.toggleAttribute("data-mg-tv", on);
    fullScreen(on);
    listeners.forEach((changed) => changed());
    if (on) {
        window.addEventListener("keydown", key, true);
        document.addEventListener("focusin", mark);
        // Once the menu it was chosen in has gone and the bar is the new one.
        setTimeout(() => on && focusOn(spots(page())[0]), 80);
    } else {
        window.removeEventListener("keydown", key, true);
        document.removeEventListener("focusin", mark);
        delete root.dataset.mgTvAt;
    }
}

/** <html data-mg-tv-at>: the bar, the featured title or below; what is not looked at is dimmed. */
function mark(): void {
    const at = document.activeElement;
    root.dataset.mgTvAt = at?.closest(".mg-bar") ? "bar" : at?.closest(".mg-hero") ? "hero" : "rows";
}

// ---------- What can be focused ----------
const bar = () => document.querySelector<HTMLElement>(".mg-bar");
const isShown = (node: Element) => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";

/** The layer in front, without the bar. */
function page(): Element {
    const dialogs = [...document.querySelectorAll(`.modals-container > *, ${byClass("modal-dialog-container")}`)].filter(isShown);
    const sheet = document.querySelector(".mg-sheet-veil:not([data-closing]) .mg-sheet");
    const search = document.querySelector(".mg-tv-search");
    const pages = [...document.querySelectorAll(".route-container")].filter(isShown);
    return dialogs.at(-1) ?? sheet ?? (search && isShown(search) ? search : null) ?? pages.at(-1) ?? document.body;
}

const spots = (within: Element | null) =>
    [...(within?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((node) => !node.matches(SKIPPED) && isShown(node));

const middle = (box: DOMRect) => box.left + box.width / 2;

/** The nearest line above or below, and on it what is nearest sideways. */
function across(from: DOMRect, nodes: HTMLElement[], sign: 1 | -1): HTMLElement | undefined {
    const centre = from.top + from.height / 2;
    const ahead = nodes
        .map((node) => ({ node, box: node.getBoundingClientRect() }))
        .filter(({ box }) => (box.top + box.height / 2 - centre) * sign > Math.min(from.height, box.height) / 2)
        .map((one) => ({ ...one, gap: sign > 0 ? one.box.top - from.bottom : from.top - one.box.bottom }));
    if (!ahead.length) return undefined;
    const first = ahead.reduce((best, one) => (one.gap < best.gap ? one : best));
    const line = ahead.filter(({ gap }) => gap <= first.gap + first.box.height / 2);
    // Cards a row has scrolled out of sight are not under anything.
    const inSight = line.filter(({ box }) => middle(box) > 0 && middle(box) < innerWidth);
    const off = (box: DOMRect) => Math.abs(middle(box) - middle(from));
    return (inSight.length ? inSight : line).reduce((best, one) => (off(one.box) < off(best.box) ? one : best)).node;
}

/** The next one on the same line. */
function along(from: DOMRect, nodes: HTMLElement[], sign: 1 | -1): HTMLElement | undefined {
    const ahead = nodes
        .map((node) => ({ node, box: node.getBoundingClientRect() }))
        .filter(({ box }) => {
            const shared = Math.min(box.bottom, from.bottom) - Math.max(box.top, from.top);
            return shared > Math.min(box.height, from.height) * 0.4 && (middle(box) - middle(from)) * sign > 1;
        });
    return ahead.length ? ahead.reduce((best, one) => (Math.abs(middle(one.box) - middle(from)) < Math.abs(middle(best.box) - middle(from)) ? one : best)).node : undefined;
}

// ---------- Moving ----------
const gliding = new WeakMap<Element, Partial<Record<"scrollTop" | "scrollLeft", number>>>();

/** By hand: the app drops the browser's own smooth scrolling. A new goal takes over from where it is. */
function glide(node: Element, axis: "scrollTop" | "scrollLeft", goal: number): void {
    const frames = gliding.get(node) ?? {};
    gliding.set(node, frames);
    cancelAnimationFrame(frames[axis] ?? 0);
    const most = axis === "scrollTop" ? node.scrollHeight - node.clientHeight : node.scrollWidth - node.clientWidth;
    const to = Math.min(Math.max(goal, 0), most);
    const from = node[axis];
    if (calm.matches) return void (node[axis] = to);
    const start = performance.now();
    const step = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / GLIDE_MS);
        node[axis] = from + (to - from) * (1 - (1 - t) ** 3);
        if (t < 1) frames[axis] = requestAnimationFrame(step);
    };
    frames[axis] = requestAnimationFrame(step);
}

function scrollerOf(node: Element): Element | null {
    for (let at = node.parentElement; at; at = at.parentElement) {
        if (at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
    }
    return null;
}

/** The focused line comes to the middle of the screen; a row moves by whole cards, and only when it must. */
function bring(node: HTMLElement): void {
    if (node.closest(".mg-bar")) return;
    const cards = node.closest(".mg-row-cards");
    if (cards) {
        const box = node.getBoundingClientRect();
        const row = cards.getBoundingClientRect();
        const gutter = parseFloat(getComputedStyle(cards).paddingLeft);
        const over = box.right - (row.right - gutter);
        const under = box.left - (row.left + gutter);
        if (under < 0) glide(cards, "scrollLeft", cards.scrollLeft + under);
        else if (over > 0) glide(cards, "scrollLeft", cards.scrollLeft + over);
    }
    const board = scrollerOf(cards ?? node);
    if (!board) return;
    if (node.closest(".mg-hero, .mg-tv-keys")) return glide(board, "scrollTop", 0);
    const box = (node.closest(".mg-row") ?? node).getBoundingClientRect();
    const view = board.getBoundingClientRect();
    glide(board, "scrollTop", board.scrollTop + box.top + box.height / 2 - (view.top + view.height / 2));
}

function focusOn(node: HTMLElement | undefined): void {
    if (!node) return;
    node.focus({ preventScroll: true });
    bring(node);
    // The page follows the tabs.
    if (node.matches(".mg-tab:not(.selected)")) node.click();
}

function move(way: Way): void {
    const front = page();
    const inFront = spots(front);
    const strip = front.closest(".mg-sheet, .modals-container") ? [] : spots(bar());
    const at = document.activeElement as HTMLElement | null;
    const inBar = Boolean(at && strip.includes(at));
    if (!at || !(inBar || inFront.includes(at))) return focusOn(inFront[0] ?? strip[0]);
    const from = at.getBoundingClientRect();
    if (way === "left" || way === "right") return focusOn(along(from, inBar ? strip : inFront, way === "right" ? 1 : -1));
    if (inBar) return way === "down" ? focusOn(inFront[0]) : undefined;
    const next = across(from, inFront, way === "down" ? 1 : -1);
    if (next || way === "down") return focusOn(next);
    focusOn(strip.find((node) => node.matches("input")) ?? strip.find((node) => node.matches(".mg-tab.selected")) ?? strip[0]);
}

function key(event: KeyboardEvent): void {
    if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector(OWN_KEYS)) return;
    const route = routeOf();
    const take = () => {
        event.preventDefault();
        event.stopImmediatePropagation();
    };
    if (event.key === "Escape") {
        // Sheets, settings and search close themselves. Elsewhere Escape would end full screen.
        if (route === "detail" || route === "settings" || document.querySelector(".mg-tv-search")) return;
        if (route === "player" && document.querySelector(`${byClass("player-container")} ${byClass("menu-layer")}`)) return;
        take();
        if (route !== "board") history.back();
        return;
    }
    const way = WAYS[event.key];
    if (!way || route === "player" || route === "intro") return;
    const field = event.target;
    if (field instanceof HTMLInputElement && field.type !== "checkbox" && (way === "left" || way === "right")) {
        const edge = way === "left" ? 0 : field.value.length;
        if (field.selectionStart !== edge || field.selectionEnd !== edge) return;
    }
    take();
    move(way);
}
