/**
 * The introduction: once, on the first start. It teaches one thing, the keys
 * that open the command bar, by having them pressed, and then shows the bar.
 */
import { button, el, GLYPHS, icon } from "../../core/ui";
import { COMMAND } from "./bar";
import { openPalette } from "./palette";

const SEEN = "mg-introduced";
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
    const skip = button("Skip", null, "plain", () => end());
    skip.classList.add("mg-intro-skip");
    root.append(el("div", "mg-intro-mist"), stage, skip);
    document.body.append(root);
    root.focus({ preventScroll: true });

    let gone = false;
    let pressed: () => void = () => {};
    const show = async (...nodes: HTMLElement[]) => {
        if (stage.childElementCount) {
            stage.dataset.leaving = "";
            await wait(360);
            delete stage.dataset.leaving;
        }
        if (!gone) stage.replaceChildren(...nodes);
    };

    const caps = MAC
        ? [cap("⌘", "command", "Left", "MetaLeft"), cap("⌘", "command", "Right", "MetaRight")]
        : [cap("⌃", "ctrl", "Hold", "Control"), cap("K", "", "Press", "KeyK")];
    function cap(sign: string, name: string, where: string, code: string) {
        const node = el("div", "mg-intro-key");
        node.dataset.code = code;
        const face = el("div", "mg-intro-cap");
        face.append(el("b", "", sign), el("span", "", name));
        node.append(face, el("small", "", where));
        return node;
    }

    const light = (event: KeyboardEvent, on: boolean) => {
        for (const c of caps) if (event.code.startsWith(c.dataset.code ?? "-")) c.toggleAttribute("data-down", on);
    };
    const down = (event: KeyboardEvent) => {
        light(event, true);
        const chord = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
        if (chord || caps.every((c) => c.hasAttribute("data-down"))) pressed();
        if (event.key === "Escape") end();
        else if (event.key === "Enter" && stage.querySelector(".mg-intro-demo") && !(document.activeElement instanceof HTMLButtonElement)) tryIt();
        else if (event.key === "Tab") {
            const stops = [...root.querySelectorAll<HTMLElement>("button")];
            const at = stops.indexOf(document.activeElement as HTMLElement);
            stops[(at + (event.shiftKey ? stops.length - 1 : 1) + (at < 0 && event.shiftKey ? 1 : 0)) % stops.length]?.focus();
        } else if (document.activeElement instanceof HTMLButtonElement && (event.key === "Enter" || event.key === " ")) return event.stopPropagation();
        event.preventDefault();
        event.stopPropagation();
    };
    const up = (event: KeyboardEvent) => light(event, false);
    const release = () => caps.forEach((c) => c.removeAttribute("data-down"));
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("blur", release);

    const end = () => {
        if (gone) return;
        gone = true;
        open = false;
        localStorage.setItem(SEEN, "1");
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
        await show(line("One quick *thing*"));
        await wait(1700);
        const keys = el("div", "mg-intro-keys");
        keys.append(...caps);
        const hint = el("p", "mg-intro-hint mg-late-hint", MAC ? "Or ⌘K, if yours has only one." : "Together.");
        setTimeout(() => (hint.dataset.on = ""), HINT_MS);
        await show(line(MAC ? "Press both *command* keys" : "Press *ctrl* and K"), keys, hint);
        if (gone) return;
        await new Promise<void>((resolve) => (pressed = resolve));
        if (gone) return;
        pressed = () => {};
        stage.dataset.done = "";
        stage.firstElementChild?.replaceWith(line("Perfect"));
        await wait(1200);
        delete stage.dataset.done;
        await show(line("Meet the *command* *bar*"), demo());
    })();
}

/** On the first start only, once Home is there to stand behind it. */
export function introduceOnce(): void {
    if (localStorage.getItem(SEEN)) return;
    const timer = window.setInterval(() => {
        if (document.documentElement.dataset.mgRoute !== "board" || !document.querySelector(".mg-hero-slide") || document.querySelector(".modals-container > *, .modal-container")) return;
        clearInterval(timer);
        introduce();
    }, 500);
}
