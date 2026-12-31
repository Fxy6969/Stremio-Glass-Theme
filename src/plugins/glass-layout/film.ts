/**
 * The film, where glass can bend it.
 *
 * The app plays video beneath the page, out of the glass's sight, but hands
 * out small frames of it (its seek bar previews). The one for this moment goes
 * right under each piece of glass, unseen by the eye (player.css). Only what frosts it
 * takes one: panels, menus and widgets. Controls show the live film itself.
 *
 * An app that can hand out live frames gives them for as long as it is asked
 * (`requestLiveFrames`). Then one picture of the whole player, always the current
 * one, takes the place of the pieces, and the controls bend it at their rims.
 */
import { el } from "../../core/ui";
import type { Cleanup } from "../../core/dom";

interface Frame {
    time: number;
    dataUrl: string;
}
interface Bridge {
    __receiveThumbnailPreview?: (frame: Frame) => void;
    /** A JPEG, base64. */
    __receiveLiveFrame?: (jpeg: string) => void;
    /** The film has cut to another shot, whose picture follows. */
    __receiveLiveCut?: () => void;
    chrome?: { webview?: { postMessage(message: string): void } };
    ipc?: { postMessage(message: string): void };
}

const EVERY_MS = 1600;
/** The app's largest frame is a good third of the window wide: more pixels would hold nothing more. */
const SCALE = 0.5;
const STEPS = 5;
const STEP_MS = 50;
const WIDTH = 400;
const LIVE_WIDTH = 480;
/** After a cut the glass shows the shot before for this long: it stands aside, and is back a little later. */
const CUT_MS = 100;
const CUT_BACK_MS = 260;
/** The app stops on its own a little later than this. */
const LIVE_EVERY_MS = 1000;

const host = window as unknown as Bridge;
const post = (message: object) => (host.chrome?.webview ?? host.ipc)?.postMessage(JSON.stringify(message));
const ask = (time: number) => post({ action: "requestThumbnail", time, maxWidth: WIDTH });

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
        // Black bars once; while frames blend they would darken the film each time.
        if (strength === 1) pen.fillRect(0, 0, canvas.width, canvas.height);
        pen.drawImage(picture, ((width - w) / 2 - box.x) * SCALE, ((height - h) / 2 - box.y) * SCALE, w * SCALE, h * SCALE);
    };
    // Glass Engine redraws what lies over it.
    const tell = () => document.dispatchEvent(new CustomEvent("mg-film", { detail: layer }));

    const place = () => {
        if (!picture || live) return;
        // Glass on glass already has the film behind it.
        const glass = [...container.querySelectorAll<HTMLElement>("[data-mg-glass='panel'], [data-mg-glass='tile']"), ...document.querySelectorAll<HTMLElement>("body > .mg-menu")].filter((g) => !g.closest(".mg-pause") && !g.parentElement?.closest("[data-mg-glass]"));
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
            if (!canvas) pieces.set(g, (canvas = el("canvas", g.closest(".mg-widgets") ? "mg-film-widget" : "")));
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

    let live: HTMLCanvasElement | null = null;
    let decoding = false;
    const receiveLive = async (jpeg: string) => {
        // One at a time: a frame that comes meanwhile is already out of date.
        if (decoding || !showing()) return;
        decoding = true;
        try {
            const bytes = Uint8Array.from(atob(jpeg), (c) => c.charCodeAt(0));
            const frame = await createImageBitmap(new Blob([bytes], { type: "image/jpeg" }));
            if (layer.isConnected) {
                if (!live) {
                    clearInterval(fading);
                    pieces.forEach((canvas) => canvas.remove());
                    pieces.clear();
                    live = el("canvas", "mg-film-live");
                    layer.append(live);
                    document.documentElement.dataset.mgFilm = "live";
                }
                if (live.width !== frame.width || live.height !== frame.height) {
                    live.width = frame.width;
                    live.height = frame.height;
                }
                live.getContext("2d")?.drawImage(frame, 0, 0);
                tell();
            }
            frame.close();
        } finally {
            decoding = false;
        }
    };
    host.__receiveLiveFrame = receiveLive;
    const receiveCut = () => {
        if (!live) return;
        // Panels carry words and keep their glass; frosted, they hardly show it.
        for (const glass of container.querySelectorAll("canvas[data-lg-canvas]")) {
            if (glass.nextElementSibling?.matches("[data-mg-glass='panel'], [data-mg-glass='tile']") || glass.closest(".mg-widgets")) continue;
            glass.animate([{ opacity: 0 }, { opacity: 0, offset: CUT_MS / CUT_BACK_MS }, {}], CUT_BACK_MS);
        }
    };
    host.__receiveLiveCut = receiveCut;
    let askedLive = -LIVE_EVERY_MS;

    /** What is left from before the controls went away would show an old picture. */
    const dropLive = () => {
        if (!live) return;
        live.remove();
        live = null;
        tell();
        askedLive = -LIVE_EVERY_MS;
        delete document.documentElement.dataset.mgFilm;
    };

    const timer = window.setInterval(() => {
        if (!showing()) return dropLive();
        if (Date.now() - askedLive >= LIVE_EVERY_MS) {
            askedLive = Date.now();
            post({ action: "requestLiveFrames", maxWidth: LIVE_WIDTH });
        }
        if (live) return;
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
            if (host.__receiveLiveFrame === receiveLive) delete host.__receiveLiveFrame;
            if (host.__receiveLiveCut === receiveCut) delete host.__receiveLiveCut;
            delete document.documentElement.dataset.mgFilm;
            if (host.__receiveThumbnailPreview === receive) host.__receiveThumbnailPreview = theirs;
            layer.remove();
        },
    };
}
