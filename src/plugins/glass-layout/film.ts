/**
 * The film, where glass can bend it.
 *
 * The app plays video beneath the page, out of the glass's sight, but hands
 * out small frames of it (its seek bar previews). The one for this moment goes
 * right under each piece of glass, which covers it: what shows through the
 * glass is the film.
 */
import { el } from "../../core/ui";
import type { Cleanup } from "../../core/dom";

interface Frame {
    time: number;
    dataUrl: string;
}
interface Bridge {
    __receiveThumbnailPreview?: (frame: Frame) => void;
    chrome?: { webview?: { postMessage(message: string): void } };
    ipc?: { postMessage(message: string): void };
}

const EVERY_MS = 1600;
/** Glass blurs what it covers, so a quarter of the size is plenty. */
const SCALE = 0.25;
const STEPS = 5;
const STEP_MS = 50;
const WIDTH = 240;

const host = window as unknown as Bridge;
const ask = (time: number) => (host.chrome?.webview ?? host.ipc)?.postMessage(JSON.stringify({ action: "requestThumbnail", time, maxWidth: WIDTH }));

export interface Film {
    /** Glass has moved: bring the film under it along. */
    place(): void;
    stop: Cleanup;
}

export function mountFilm(container: HTMLElement, video: () => HTMLVideoElement | null, showing: () => boolean): Film {
    const layer = el("div", "mg-film");
    layer.setAttribute("aria-hidden", "true");
    container.querySelector(":scope > [class*='video-layer-']")?.after(layer);
    if (!layer.isConnected) container.prepend(layer);
    const pieces = new Map<HTMLElement, HTMLCanvasElement>();
    let picture: HTMLImageElement | null = null;
    let fading = 0;
    let asked = -EVERY_MS;

    const paint = (canvas: HTMLCanvasElement, box: DOMRect, strength: number) => {
        const pen = canvas.getContext("2d");
        if (!pen || !picture) return;
        const { clientWidth: width, clientHeight: height } = container;
        const fit = Math.min(width / picture.naturalWidth, height / picture.naturalHeight);
        const w = picture.naturalWidth * fit;
        const h = picture.naturalHeight * fit;
        pen.globalAlpha = strength;
        pen.fillRect(0, 0, canvas.width, canvas.height);
        pen.drawImage(picture, ((width - w) / 2 - box.x) * SCALE, ((height - h) / 2 - box.y) * SCALE, w * SCALE, h * SCALE);
    };
    // Glass Engine redraws what lies over it.
    const tell = () => document.dispatchEvent(new CustomEvent("mg-film", { detail: layer }));

    const place = () => {
        if (!picture) return;
        // Glass on glass already has the film behind it.
        const glass = [...container.querySelectorAll<HTMLElement>("[data-mg-glass]")].filter((g) => !g.closest(".mg-pause, .mg-skip:not([data-on])") && !g.parentElement?.closest("[data-mg-glass]"));
        const kept = new Set(glass);
        for (const [g, canvas] of pieces) {
            if (kept.has(g)) continue;
            canvas.remove();
            pieces.delete(g);
        }
        // Every box first, then every write: taking turns would lay the page out once for each piece.
        const boxes = glass.map((g) => g.getBoundingClientRect());
        let moved = false;
        glass.forEach((g, i) => {
            const box = boxes[i];
            let canvas = pieces.get(g);
            if (!canvas) pieces.set(g, (canvas = el("canvas", g.closest(".mg-skip") ? "mg-film-skip" : g.closest(".mg-widgets") ? "mg-film-widget" : "")));
            const at = [box.x, box.y, box.width, box.height].map(Math.round).join(" ");
            if (canvas.dataset.at === at) return;
            canvas.dataset.at = at;
            moved = true;
            canvas.hidden = !box.width;
            if (!box.width) return;
            const [width, height] = [Math.ceil(box.width * SCALE), Math.ceil(box.height * SCALE)];
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
                Object.assign(canvas.style, { width: `${box.width - 2}px`, height: `${box.height - 2}px`, borderRadius: getComputedStyle(g).borderRadius });
            }
            canvas.style.left = `${box.x + 1}px`;
            canvas.style.top = `${box.y + 1}px`;
            paint(canvas, box, 1);
            if (!canvas.isConnected) layer.append(canvas);
        });
        if (moved) tell();
    };

    const show = (next: HTMLImageElement) => {
        const first = !picture;
        picture = next;
        clearInterval(fading);
        place();
        if (first) return;
        let left = STEPS;
        fading = window.setInterval(() => {
            left -= 1;
            for (const [g, canvas] of pieces) if (!canvas.hidden) paint(canvas, g.getBoundingClientRect(), left ? 1 / (left + 1) : 1);
            tell();
            if (!left) clearInterval(fading);
        }, STEP_MS);
    };

    const theirs = host.__receiveThumbnailPreview;
    const receive = (frame: Frame) => {
        theirs?.(frame);
        const now = video()?.currentTime ?? -1;
        // The seek bar asks for frames from elsewhere in the film.
        if (!frame?.dataUrl || Math.abs(frame.time - now) > 12 || !showing()) return;
        const next = new Image();
        next.src = frame.dataUrl;
        // Decoded off the main thread, so that a new frame never holds up an animation.
        next.decode().then(() => layer.isConnected && show(next), () => {});
    };
    host.__receiveThumbnailPreview = receive;

    const timer = window.setInterval(() => {
        if (!showing()) return;
        place();
        const v = video();
        if (!v || !(v.duration > 0) || Date.now() - asked < EVERY_MS || (v.paused && picture)) return;
        asked = Date.now();
        ask(v.currentTime);
    }, 200);
    return {
        place,
        stop() {
            clearInterval(timer);
            clearInterval(fading);
            if (host.__receiveThumbnailPreview === receive) host.__receiveThumbnailPreview = theirs;
            layer.remove();
        },
    };
}
