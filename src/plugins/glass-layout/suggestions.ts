/** The words that take turns in the empty command bar. */
import type { Cleanup } from "../../core/dom";

export const SUGGESTIONS = ["Search titles, pages and settings", "Try “Dune”", "Try “light mode”", "Try “let it snow”", "Try “bar position”", "Try “confetti”"];
const TURN_MS = 2600;
const FADE_MS = 180;

export function mountShimmer(input: HTMLInputElement, words: string[]): Cleanup {
    let at = 0;
    input.placeholder = words[0];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
    let fade = 0;
    const timer = window.setInterval(() => {
        if (input.value) return;
        input.dataset.turning = "";
        fade = window.setTimeout(() => {
            at = (at + 1) % words.length;
            input.placeholder = words[at];
            delete input.dataset.turning;
        }, FADE_MS);
    }, TURN_MS);
    return () => {
        clearInterval(timer);
        clearTimeout(fade);
    };
}
