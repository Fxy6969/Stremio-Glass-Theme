/**
 * What a key just did, said at the top of the player for a moment: how far it
 * skipped, how loud it is, how fast it plays. Pressing again adds to the one
 * that is there. The controls stay away meanwhile.
 */
import { el, GLYPHS, icon } from "../../core/ui";

const STAY_MS = 1100;

export interface Flash {
    node: HTMLElement;
    skip(by: number, to: number, length: number): void;
    volume(level: number, words: string, muted: boolean): void;
    speed(rate: number): void;
    stop(): void;
}

const calm = matchMedia("(prefers-reduced-motion: reduce)");

/** 3:07, or 1:02:45. */
export function clock(seconds: number): string {
    const s = Math.max(0, Math.round(seconds));
    const rest = [Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
    return s >= 3600 ? `${Math.floor(s / 3600)}:${rest}` : rest.replace(/^0/, "");
}

export function createFlash(shown: () => void): Flash {
    const node = el("div", "mg-flash");
    node.setAttribute("role", "status");
    const pill = el("div", "mg-flash-pill");
    pill.dataset.mgGlass = "capsule";
    const mark = el("span", "mg-flash-mark");
    const big = el("strong", "");
    const small = el("span", "mg-flash-small");
    const track = el("span", "mg-flash-track");
    // The glass keeps its canvas inside the pill, so the words have a face of their own.
    const face = el("div", "mg-flash-face");
    face.append(mark, big, small, track);
    pill.append(face);
    node.append(pill);
    let timer = 0;
    let glyph = "";
    let sum = 0;
    let base = 0;
    const on = () => "on" in node.dataset;

    const show = (kind: string, next: string, words: string, rest: string, push: number) => {
        if (node.dataset.kind !== kind) node.dataset.kind = kind;
        if (glyph !== next) mark.replaceChildren(icon((glyph = next)));
        big.textContent = words;
        small.textContent = rest;
        if (push && !calm.matches) {
            mark.animate([{ transform: `translateX(${push * 7}px) rotate(${push * 24}deg)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        }
        node.dataset.on = "";
        shown();
        clearTimeout(timer);
        timer = window.setTimeout(() => delete node.dataset.on, STAY_MS);
    };
    return {
        node,
        skip(by, to, length) {
            if (!on() || node.dataset.kind !== "skip" || Math.sign(sum) !== Math.sign(by)) {
                sum = 0;
                base = to - by;
            }
            sum += by;
            const at = Math.min(Math.max(base + sum, 0), length);
            track.style.setProperty("--mg-progress", `${length > 0 ? (at / length) * 100 : 0}%`);
            show("skip", by < 0 ? GLYPHS.behind : GLYPHS.ahead, `${by < 0 ? "−" : "+"}${Math.abs(sum)} s`, clock(at), Math.sign(by));
        },
        volume(level, words, muted) {
            track.style.setProperty("--mg-progress", `${muted ? 0 : level * 100}%`);
            show("volume", muted || level === 0 ? GLYPHS.mute : level < 0.5 ? GLYPHS.soft : GLYPHS.sound, muted ? "Muted" : words, "", 0);
        },
        speed(rate) {
            show("speed", GLYPHS.speed, `${rate}×`, "Speed", 0);
        },
        stop() {
            clearTimeout(timer);
            node.remove();
        },
    };
}
