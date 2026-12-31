/**
 * The introduction: once, on the first start. It goes through what the app can
 * do (introduction-steps.ts) by having it done, then has the keys pressed that
 * open the command bar, and shows the bar.
 */
import { button, el, GLYPHS, icon } from "../../core/ui";
import { COMMAND } from "./bar";
import { cap, STEPS } from "./introduction-steps";
import { openPalette } from "./palette";
import { pictures } from "./previews";

const SEEN = "mg-introduced";
/** Goes up when there is something new to show, and then it is shown once more. */
const EDITION = "2";
const PRAISE_MS = 2000;
const HINT_MS = 3000;
const MAC = COMMAND === "⌘";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Words come up one after another; `*these*` are in italics. */
function line(text: string): HTMLElement {
    const node = el("h1", "mg-intro-line");
    node.setAttribute("aria-label", text.replace(/\*/g, ""));
    text.split(" ").forEach((word, i) => {
        const part = el(word.startsWith("*") ? "em" : "span", "", word.replace(/\*/g, ""));
        part.setAttribute("aria-hidden", "true");
        part.style.setProperty("--mg-turn", String(i));
        node.append(part, " ");
    });
    return node;
}

const DEMOS: Array<[string, string]> = [
    [GLYPHS.search, "Dune: Part Two"],
    [GLYPHS.moon, "Light mode"],
    [GLYPHS.bar, "Bar position"],
    [GLYPHS.snow, "Let it snow"],
];

let open = false;

export function introduce(): void {
    if (open) return;
    open = true;
    const returnFocus = document.activeElement;
    const root = el("div", "mg-intro");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Introduction");
    root.tabIndex = -1;
    const stage = el("div", "mg-intro-stage");
    stage.setAttribute("aria-live", "polite");
    const foot = el("div", "mg-intro-foot");
    const dots = el("div", "mg-intro-dots");
    dots.setAttribute("role", "img");
    dots.append(...Array.from({ length: STEPS.length + 1 }, () => el("span", "")));
    foot.append(button("Skip", null, "plain", () => end()), dots, button("Next", null, "plain", () => next(false)));
    root.append(el("div", "mg-intro-mist"), stage, foot);
    document.body.append(root);
    root.focus({ preventScroll: true });

    let gone = false;
    let pressed: () => void = () => {};
    /** On to the next step: because this one was done, or because Next was pressed. */
    let next: (done: boolean) => void = () => {};
    let stepKey: ((event: KeyboardEvent) => boolean) | undefined;
    const reach = (n: number) => {
        foot.dataset.on = "";
        dots.setAttribute("aria-label", `Step ${n + 1} of ${dots.childElementCount}`);
        [...dots.children].forEach((dot, i) => dot.toggleAttribute("data-now", i === n));
    };
    const show = async (...nodes: HTMLElement[]) => {
        if (stage.childElementCount) {
            stage.dataset.leaving = "";
            await wait(360);
            delete stage.dataset.leaving;
        }
        if (gone) return;
        stage.replaceChildren(...nodes);
        // What had the focus may just have left.
        if (!root.contains(document.activeElement)) root.focus({ preventScroll: true });
    };
    /** Say so, for as long as it takes to read. */
    const praise = async (words: string, ms: number) => {
        stage.dataset.done = "";
        stage.firstElementChild?.replaceWith(line(words));
        await wait(ms);
        delete stage.dataset.done;
    };

    const caps = MAC
        ? [cap("⌘", "command", "Left", "MetaLeft"), cap("⌘", "command", "Right", "MetaRight")]
        : [cap("⌃", "ctrl", "Hold", "Control"), cap("K", "", "Press", "KeyK")];

    const light = (event: KeyboardEvent, on: boolean) => {
        for (const c of root.querySelectorAll<HTMLElement>(".mg-intro-key")) if (event.code.startsWith(c.dataset.code ?? "-")) c.toggleAttribute("data-down", on);
    };
    const down = (event: KeyboardEvent) => {
        light(event, true);
        const chord = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
        if (chord || caps.every((c) => c.hasAttribute("data-down"))) pressed();
        // The windows to choose from have arrow keys of their own; the root keeps those from Stremio.
        if (event.key.startsWith("Arrow") && document.activeElement?.closest(".mg-modes")) return;
        const inButton = document.activeElement instanceof HTMLButtonElement;
        if (event.key === "Escape") end();
        else if (stepKey?.(event)) void 0;
        else if (event.key === "Enter" && !inButton && !stage.querySelector(".mg-intro-demo")) next(false);
        else if (event.key === "Enter" && !inButton) tryIt();
        else if (event.key === "Tab") {
            const stops = [...root.querySelectorAll<HTMLElement>("button")].filter((stop) => stop.tabIndex >= 0 && stop.checkVisibility({ visibilityProperty: true }));
            const at = stops.indexOf(document.activeElement as HTMLElement);
            stops[(at + (event.shiftKey ? stops.length - 1 : 1) + (at < 0 && event.shiftKey ? 1 : 0)) % stops.length]?.focus();
        } else if (inButton && (event.key === "Enter" || event.key === " ")) return event.stopPropagation();
        event.preventDefault();
        event.stopPropagation();
    };
    const up = (event: KeyboardEvent) => light(event, false);
    const release = () => root.querySelectorAll(".mg-intro-key").forEach((c) => c.removeAttribute("data-down"));
    root.addEventListener("keydown", (event) => event.stopPropagation());
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("blur", release);

    const end = () => {
        if (gone) return;
        gone = true;
        open = false;
        localStorage.setItem(SEEN, EDITION);
        window.removeEventListener("keydown", down, true);
        window.removeEventListener("keyup", up, true);
        window.removeEventListener("blur", release);
        root.dataset.closing = "";
        setTimeout(() => root.remove(), 500);
        if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
    const tryIt = () => {
        end();
        openPalette();
    };

    const demo = () => {
        const node = el("div", "mg-intro-demo");
        const mark = el("span", "mg-intro-demo-icon");
        const typed = el("span", "mg-intro-demo-text");
        const bar = el("div", "mg-intro-demo-bar");
        bar.setAttribute("aria-hidden", "true");
        bar.append(mark, typed);
        const icons = el("div", "mg-intro-demo-icons");
        icons.setAttribute("aria-hidden", "true");
        icons.append(...[GLYPHS.home, GLYPHS.movies, GLYPHS.shows, GLYPHS.library, GLYPHS.settings, GLYPHS.party, GLYPHS.snow].map((g) => icon(g)));
        const choices = el("div", "mg-actions");
        choices.append(button("Try it", null, "primary", tryIt), button("Start watching", null, "plain", end));
        node.append(bar, icons, el("p", "mg-intro-hint", `Titles, pages and settings, always ${COMMAND}K away.`), choices);
        void (async () => {
            const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
            for (let i = 0; !gone; i = (i + 1) % DEMOS.length) {
                const [glyph, words] = DEMOS[i];
                mark.replaceChildren(icon(glyph));
                for (let n = calm ? words.length : 1; n <= words.length && !gone; n += 1) {
                    typed.textContent = words.slice(0, n);
                    await wait(55);
                }
                await wait(1500);
            }
        })();
        return node;
    };

    void (async () => {
        await wait(500);
        await show(line("Welcome to *Refract*"));
        const [titles] = await Promise.all([pictures().catch(() => []), wait(1900)]);
        for (const [n, step] of STEPS.entries()) {
            if (gone) return;
            const over = new Promise<boolean>((resolve) => (next = resolve));
            const { node, key } = step.build(titles, () => next(true));
            node.classList.add("mg-intro-step");
            reach(n);
            await show(line(step.words), node, el("p", "mg-intro-hint", step.hint));
            stepKey = key;
            const done = await over;
            if (done && step.praise) await praise(step.praise, PRAISE_MS);
            stepKey = undefined;
        }
        next = () => {};
        reach(STEPS.length);
        await show(line("One last *thing*"));
        await wait(1700);
        const keys = el("div", "mg-intro-keys");
        keys.append(...caps);
        const hint = el("p", "mg-intro-hint mg-late-hint", MAC ? "Or ⌘K, if yours has only one." : "Together.");
        setTimeout(() => (hint.dataset.on = ""), HINT_MS);
        await show(line(MAC ? "Press both *command* keys" : "Press *ctrl* and K"), keys, hint);
        if (gone) return;
        const done = await new Promise<boolean>((resolve) => {
            next = resolve;
            pressed = () => resolve(true);
        });
        if (gone) return;
        pressed = next = () => {};
        if (done) await praise("Perfect", 1200);
        await show(line("Meet the *command* *bar*"), demo());
    })();
}

/** On the first start only, once Home is there to stand behind it. */
export function introduceOnce(): void {
    if (localStorage.getItem(SEEN) === EDITION) return;
    const timer = window.setInterval(() => {
        if (document.documentElement.dataset.mgRoute !== "board" || !document.querySelector(".mg-hero-slide") || document.querySelector(".modals-container > *, .modal-container")) return;
        clearInterval(timer);
        introduce();
    }, 500);
}
