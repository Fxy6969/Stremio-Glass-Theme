/**
 * What there is to see until the film starts: its artwork, sinking into its own
 * colours, and its logo filling with light as the film loads.
 *
 * A torrent's progress is Stremio's own number. Anything else has none, so the
 * light only slows down towards the end, and the words say no more than is known.
 */
import { byClass } from "../../core/dom";
import { artOf, type Title, type Video } from "../../core/titles";
import { artwork, el, logo, small } from "../../core/ui";

/** A film that is there at once would only make this blink. */
const LEAST_MS = 700;
const LEAVE_MS = 700;
/** Without a number: how long until about two thirds are filled. */
const PACE_MS = 5000;

export interface Splash {
    tell(meta: Title, episode?: Video): void;
    tick(): void;
    /** The film is on: make way. */
    leave(instant?: boolean): void;
}

/** A soft copy, painted once: a CSS blur this wide would be redone on every frame. */
function soften(url: string, onto: HTMLCanvasElement): void {
    const image = new Image();
    image.onload = () => {
        const tiny = el("canvas", "");
        [tiny.width, tiny.height] = [20, 11];
        tiny.getContext("2d")?.drawImage(image, 0, 0, 20, 11);
        [onto.width, onto.height] = [240, 135];
        const pen = onto.getContext("2d");
        if (!pen) return;
        pen.imageSmoothingQuality = "high";
        pen.drawImage(tiny, 0, 0, 240, 135);
        onto.dataset.here = "";
    };
    image.src = url;
}

export function openSplash(container: HTMLElement): Splash {
    const node = el("div", "mg-splash");
    node.setAttribute("role", "status");
    const soft = el("canvas", "mg-splash-soft");
    const face = el("div", "mg-splash-face");
    const name = el("div", "mg-splash-logo");
    const line = el("p", "mg-splash-line");
    const words = el("p", "mg-splash-words", "Loading");
    face.append(name, line, words);
    node.append(soft, face);
    const bar = container.querySelector(`:scope > ${byClass("nav-bar-layer")}`);
    if (bar) bar.before(node);
    else container.append(node);

    const since = performance.now();
    let shown = "";
    let filled = 0;
    let left = false;
    const fill = (part: number) => {
        filled = Math.max(filled, Math.min(part, 1));
        name.style.setProperty("--mg-filled", `${(filled * 100).toFixed(1)}%`);
    };
    return {
        tell(meta, episode) {
            const key = `${meta.id}/${episode?.id}`;
            if (shown === key) return;
            shown = key;
            const url = small(artOf(meta));
            node.querySelector(".mg-splash-art")?.remove();
            node.prepend(artwork(meta, "mg-splash-art", "full"));
            if (url) soften(url, soft);
            const lit = logo(meta, "span", "mg-splash-lit");
            lit.setAttribute("aria-hidden", "true");
            name.replaceChildren(logo(meta, "span", "mg-splash-dim"), lit);
            line.textContent = episode ? [episode.season != null && `Season ${episode.season}, episode ${episode.episode}`, episode.title].filter(Boolean).join(" · ") : (meta.releaseInfo ?? "");
        },
        tick() {
            if (left) return;
            const layer = container.querySelector(`:scope > ${byClass("buffering-layer")}`);
            const [peers, speed] = [...(layer?.querySelectorAll(byClass("stat")) ?? [])].map((n) => parseFloat(n.textContent ?? ""));
            if (peers === undefined) {
                fill(0.95 * (1 - Math.exp((since - performance.now()) / PACE_MS)));
                words.textContent = performance.now() - since > 12000 ? "Still loading. This source is slow." : "Loading";
                return;
            }
            const clip = [...(layer?.querySelectorAll<HTMLElement>("img") ?? [])].map((i) => i.style.clipPath).find(Boolean);
            const percent = clip ? 100 - parseFloat(clip.split(/\s+/)[1]) : 0;
            fill(percent / 100);
            words.textContent = !peers ? "Finding peers" : [`${Math.round(percent)}%`, `${peers} ${peers === 1 ? "peer" : "peers"}`, speed ? `${speed} MB/s` : ""].filter(Boolean).join(" · ");
        },
        leave(instant = false) {
            if (left) return;
            left = true;
            if (instant) return node.remove();
            fill(1);
            setTimeout(() => {
                node.dataset.closing = "";
                setTimeout(() => node.remove(), LEAVE_MS);
            }, Math.max(0, LEAST_MS - (performance.now() - since)));
        },
    };
}
